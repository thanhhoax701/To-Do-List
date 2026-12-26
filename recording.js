'use strict';

(() => {
  const elements = {
    authGate: document.getElementById('authGate'),
    recordingApp: document.getElementById('recordingApp'),
    searchForm: document.getElementById('searchForm'),
    startTime: document.getElementById('startTime'),
    endTime: document.getElementById('endTime'),
    direction: document.getElementById('direction'),
    phone: document.getElementById('phone'),
    searchButton: document.getElementById('searchButton'),
    todayButton: document.getElementById('todayButton'),
    resultSummary: document.getElementById('resultSummary'),
    errorMessage: document.getElementById('errorMessage'),
    recordingRows: document.getElementById('recordingRows'),
    pagination: document.getElementById('pagination'),
    prevPage: document.getElementById('prevPage'),
    nextPage: document.getElementById('nextPage'),
    pageLabel: document.getElementById('pageLabel'),
    audioPlayer: document.getElementById('audioPlayer')
  };

  let currentPage = 1;
  let totalNumber = 0;
  const pageSize = 100;

  function toLocalInput(date) {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }

  function setToday() {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    elements.startTime.value = toLocalInput(start);
    elements.endTime.value = toLocalInput(now);
  }

  function normalizePhone() {
    const digits = elements.phone.value.replace(/\D/g, '');
    return digits.replace(/^0+/, '');
  }

  function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorMessage.hidden = false;
  }

  function clearError() {
    elements.errorMessage.hidden = true;
    elements.errorMessage.textContent = '';
  }

  function formatTime(rawTime) {
    if (!rawTime) return '—';
    const value = String(rawTime).trim();
    const parts = value.match(
      /^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2}):(\d{2})$/
    );
    const date = parts
      ? new Date(
          Number(parts[3]),
          Number(parts[1]) - 1,
          Number(parts[2]),
          Number(parts[4]),
          Number(parts[5]),
          Number(parts[6])
        )
      : new Date(value.replace(' ', 'T'));
    return Number.isNaN(date.getTime())
      ? String(rawTime)
      : date.toLocaleString('vi-VN');
  }

  function formatDuration(rawSeconds) {
    const seconds = Number(rawSeconds);
    if (!Number.isFinite(seconds)) return '—';
    const minutes = Math.floor(seconds / 60);
    const remainder = Math.floor(seconds % 60);
    return `${minutes}:${String(remainder).padStart(2, '0')}`;
  }

  function formatBytes(rawBytes) {
    const bytes = Number(rawBytes);
    if (!Number.isFinite(bytes)) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function createCell(text) {
    const cell = document.createElement('td');
    cell.textContent = text;
    return cell;
  }

  function createActionCell(record) {
    const cell = document.createElement('td');
    const group = document.createElement('div');
    group.className = 'action-group';

    const playButton = document.createElement('button');
    playButton.type = 'button';
    playButton.className = 'action-link';
    playButton.textContent = 'Nghe';
    playButton.addEventListener('click', () => {
      elements.audioPlayer.src = `/api/recording/download?id=${encodeURIComponent(record.id)}&disposition=inline`;
      elements.audioPlayer.load();
      elements.audioPlayer.play().catch(() => showError('Không thể phát ghi âm này.'));
    });

    const downloadLink = document.createElement('a');
    downloadLink.className = 'action-link';
    downloadLink.href = `/api/recording/download?id=${encodeURIComponent(record.id)}&disposition=attachment`;
    downloadLink.textContent = 'Tải';

    group.append(playButton, downloadLink);
    cell.append(group);
    return cell;
  }

  function renderRows(records) {
    elements.recordingRows.replaceChildren();
    records.forEach((record) => {
      const row = document.createElement('tr');
      row.append(
        createCell(String(record.id ?? '—')),
        createCell(formatTime(record.time)),
        createCell(String(record.call_from || record.caller || '—')),
        createCell(String(record.call_to || record.callee || '—')),
        createCell(formatDuration(record.duration)),
        createCell(formatBytes(record.size)),
        createCell(String(record.call_type || '—'))
      );
      row.append(createActionCell(record));
      elements.recordingRows.append(row);
    });
  }

  function updatePagination() {
    const maxPage = Math.max(1, Math.ceil(totalNumber / pageSize));
    elements.pagination.hidden = totalNumber <= pageSize;
    elements.pageLabel.textContent = `Trang ${currentPage}/${maxPage}`;
    elements.prevPage.disabled = currentPage <= 1;
    elements.nextPage.disabled = currentPage >= maxPage;
  }

  async function search(page = 1) {
    clearError();
    const start = new Date(elements.startTime.value);
    const end = new Date(elements.endTime.value);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      showError('Vui lòng chọn khoảng thời gian.');
      return;
    }
    if (start.getTime() > end.getTime()) {
      showError('Thời gian bắt đầu phải trước thời gian kết thúc.');
      return;
    }

    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
      start_time: String(Math.floor(start.getTime() / 1000)),
      end_time: String(Math.floor(end.getTime() / 1000))
    });
    const phone = normalizePhone();
    if (phone) {
      params.set(elements.direction.value === 'outbound' ? 'callee' : 'caller', phone);
    }

    elements.searchButton.disabled = true;
    elements.searchButton.textContent = 'Đang tìm...';
    elements.resultSummary.textContent = 'Đang tải dữ liệu...';

    try {
      const response = await fetch(`/api/recording/search?${params}`, {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' }
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Không thể tìm ghi âm.');
      }
      const records = Array.isArray(data.data) ? data.data : [];
      totalNumber = Number(data.total_number || records.length || 0);
      currentPage = page;
      renderRows(records);
      elements.resultSummary.textContent = `Tìm thấy ${totalNumber} ghi âm`;
      updatePagination();
    } catch (error) {
      renderRows([]);
      elements.resultSummary.textContent = 'Không thể tải kết quả.';
      showError(error.message || 'Không thể tìm ghi âm.');
    } finally {
      elements.searchButton.disabled = false;
      elements.searchButton.textContent = 'Tìm ghi âm';
    }
  }

  async function checkSession() {
    try {
      const response = await fetch('/api/auth/session', {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' }
      });
      const data = await response.json().catch(() => ({ authenticated: false }));
      if (!response.ok || data.authenticated !== true) {
        elements.authGate.hidden = false;
        return;
      }
      elements.recordingApp.hidden = false;
      setToday();
    } catch {
      elements.authGate.hidden = false;
    }
  }

  elements.searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    search(1);
  });
  elements.todayButton.addEventListener('click', setToday);
  elements.prevPage.addEventListener('click', () => search(currentPage - 1));
  elements.nextPage.addEventListener('click', () => search(currentPage + 1));

  checkSession();
})();
