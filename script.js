// ========== NHẬP API BACKEND BẢO MẬT ==========
// Kết nối dữ liệu qua Backend Server; không dùng trực tiếp Firebase SDK trên trình duyệt
import { auth, db, storage } from "./firebase.js";
import {
    isSignInWithEmailLink,
    sendSignInLinkToEmail,
    signInWithEmailLink,
    signInWithEmailAndPassword,
    signOut,
    apiPinLogin,
    apiSuperAdminLogin,
    apiGetSession,
    ref,
    push,
    onValue,
    remove,
    update,
    get,
    set,
    runTransaction,
    serverTimestamp,
    firebaseStorageRef,
    uploadBytes,
    getDownloadURL
} from "./api-client.js";
import { recordSuccessfulLogin } from "./login-log.js";

/* ========== DOM ELEMENTS ========== */
// Phần tử lịch và tiêu đề tháng
const calendarDiv = document.getElementById("calendar");
const monthYear = document.getElementById("monthYear");
const taskTable = document.getElementById("taskTable");
const taskTableContainer = document.querySelector(".task-table-scroll");
const selectedDateTitle = document.getElementById("selectedDateTitle");

// Nút chuyển tháng
const prevBtn = document.getElementById("prevMonth");
const nextBtn = document.getElementById("nextMonth");

// Nút xóa (ngày, tuần, tháng, công việc được chọn)
const deleteSelectMain = document.getElementById("deleteSelectMain");
const deleteSelect = document.getElementById("deleteSelect");
const deleteDayBtn = document.getElementById("deleteDayBtn");
const deleteWeekBtn = document.getElementById("deleteWeekBtn");
const deleteMonthBtn = document.getElementById("deleteMonthBtn");
const deleteSelectedBtn = document.getElementById("deleteSelectedBtn");
const selectAllCheckbox = document.getElementById("selectAllCheckbox");
const selectAllControl = selectAllCheckbox.closest(".task-select-all");

// Dropdown chọn tuần và tháng
const weekSelect = document.getElementById("weekSelect");
const monthPicker = document.getElementById("monthPicker");

// Modal thêm/sửa công việc
const modal = document.getElementById("taskModal");
const modalTitle = document.getElementById("modalTitle");
const taskIdField = document.getElementById("taskId");

// Modal xác nhận tùy chỉnh (hiển thị thông báo, xác nhận với giao diện đẹp hơn alert/confirm mặc định)
const customAlertModal = document.getElementById('customAlertModal');
const customAlertBody = document.getElementById('customAlertBody'); // Nơi hiển thị nội dung thông báo
const customAlertOk = document.getElementById('customAlertOk'); // Nút OK
const customAlertCancel = document.getElementById('customAlertCancel'); // Nút Hủy

// Input fields cho công việc trong modal thêm/sửa
const contentInput = document.getElementById("content"); // Nội dung công việc
const descriptionInput = document.getElementById("description"); // Mô tả
const requesterInput = document.getElementById("requester"); // Người yêu cầu
const unitInput = document.getElementById("unit"); // Đơn vị thực hiện
const assigneeInput = document.getElementById("assignee"); // Phụ trách
const startDateInput = document.getElementById("taskStartDate"); // Ngày bắt đầu
const endDateInput = document.getElementById("taskEndDate"); // Ngày kết thúc
const resultInput = document.getElementById("result"); // Kết quả
const directionInput = document.getElementById("direction"); // Hướng xử lý
const completionInput = document.getElementById("completion"); // % hoàn thành
const statusInput = document.getElementById("status"); // Trạng thái công việc
const noteInput = document.getElementById("note"); // Ghi chú
const saveTaskBtn = document.getElementById("saveTaskBtn"); // Nút lưu
const taskCategoryInput = document.getElementById("taskCategory");
const taskPriorityInput = document.getElementById("taskPriority");
const reminderAtInput = document.getElementById("reminderAt");
const reminderLeadInput = document.getElementById("reminderLead");
const reminderRepeatInput = document.getElementById("reminderRepeat");
const reminderEnabledInput = document.getElementById("reminderEnabled");
const reminderStatus = document.getElementById("reminderStatus");
const reminderOptionFields = document.querySelectorAll(".reminder-option-field");

// Chỉ báo loading (vòng xoay chờ đợi khi xử lý async)
const loadingIndicator = document.getElementById("loadingIndicator");
const loadingMessage = document.getElementById("loadingMessage");

// Menu sidebar
const menuToggleBtn = document.getElementById("menuToggleBtn");
const menuCloseBtn = document.getElementById("menuCloseBtn");
const sideMenuPanel = document.getElementById("sideMenuPanel");
const scheduleForm = document.getElementById('scheduleForm');
const scheduleEditorModal = document.getElementById('scheduleEditorModal');
const nbItCalendar = document.getElementById('nbItCalendar');
const nbItScheduleCount = document.getElementById('nbItScheduleCount');
const nbItYearInput = document.getElementById('nbItYear');
const nbItMonthFilter = document.getElementById('nbItMonthFilter');
const nbItEntryModal = document.getElementById('nbItEntryModal');
const nbItEntryModalTitle = document.getElementById('nbItEntryModalTitle');
const nbItEntryCloseBtn = document.getElementById('nbItEntryCloseBtn');
const nbItEntryForm = document.getElementById('nbItEntryForm');
let nbItEntryReturnFocus = null;
const nbItEntryIdInput = document.getElementById('nbItEntryId');
const nbItEmployeePicker = document.getElementById('nbItEmployeePicker');
const nbItEmployeeHint = document.getElementById('nbItEmployeeHint');
const nbItKindInput = document.getElementById('nbItKind');
const nbItLabelInput = document.getElementById('nbItLabel');
const nbItStartDateInput = document.getElementById('nbItStartDate');
const nbItEndDateInput = document.getElementById('nbItEndDate');
const nbItSaveBtn = document.getElementById('nbItSaveBtn');
const nbItAddBtn = document.getElementById('nbItAddBtn');
const nbItCancelBtn = document.getElementById('nbItCancelBtn');
const nbItDeleteBtn = document.getElementById('nbItDeleteBtn');
const nbItRefreshBtn = document.getElementById('nbItRefreshBtn');
const nbItImportBtn = document.getElementById('nbItImportBtn');
const nbItImportFileInput = document.getElementById('nbItImportFile');
const nbItExportBtn = document.getElementById('nbItExportBtn');
const nbItAddDesktopBtn = document.getElementById('nbItAddDesktopBtn');
const nbItDeleteAllBtn = document.getElementById('nbItDeleteAllBtn');
const nbItPreviousYearBtn = document.getElementById('nbItPreviousYear');
const nbItNextYearBtn = document.getElementById('nbItNextYear');
const nbItSelectionModeBtn = document.getElementById('nbItSelectionModeBtn');
const nbItClearSelectionBtn = document.getElementById('nbItClearSelectionBtn');
const nbItSaveSelectionBtn = document.getElementById('nbItSaveSelectionBtn');
const nbItSelectionCount = document.getElementById('nbItSelectionCount');
const scheduleEditorTitle = document.getElementById('scheduleEditorTitle');
const scheduleDateInput = document.getElementById('scheduleDate');
const scheduleTimeInput = document.getElementById('scheduleTime');
const scheduleTypeInput = document.getElementById('scheduleType');
const scheduleTypeField = document.getElementById('scheduleTypeField');
const scheduleManagementTitle = document.getElementById('scheduleManagementTitle');
const scheduleListTitle = document.getElementById('scheduleListTitle');
const scheduleLocationInput = document.getElementById('scheduleLocation');
const maintenanceContentInput = document.getElementById('maintenanceContent');
const maintenanceEquipmentInput = document.getElementById('maintenanceEquipment');
const maintenanceStartDateInput = document.getElementById('maintenanceStartDate');
const maintenanceEndDateInput = document.getElementById('maintenanceEndDate');
const maintenanceDueDateInput = document.getElementById('maintenanceDueDate');
const maintenanceCycleInput = document.getElementById('maintenanceCycle');
const maintenanceResultInput = document.getElementById('maintenanceResult');
const maintenanceNoteInput = document.getElementById('maintenanceNote');
const maintenanceEvidenceInput = document.getElementById('maintenanceEvidence');
const maintenanceEvidenceCurrent = document.getElementById('maintenanceEvidenceCurrent');
const maintenanceLinkInput = document.getElementById('maintenanceLink');
const scheduleUnitInput = document.getElementById('scheduleUnit');
const scheduleAssigneeInput = document.getElementById('scheduleAssignee');
const scheduleAssigneeLabel = document.getElementById('scheduleAssigneeLabel');
const scheduleStatusInput = document.getElementById('scheduleStatus');
let scheduleStatusPickerSync = () => {};
const scheduleNoteInput = document.getElementById('scheduleNote');
const scheduleList = document.getElementById('scheduleList');
const saveScheduleBtn = document.getElementById('saveScheduleBtn');
const cancelScheduleEditBtn = document.getElementById('cancelScheduleEditBtn');
const refreshScheduleBtn = document.getElementById('refreshScheduleBtn');
const openScheduleFormBtn = document.getElementById('openScheduleFormBtn');
const importScheduleBtn = document.getElementById('importScheduleBtn');
const exportScheduleBtn = document.getElementById('exportScheduleBtn');
const deleteAllSchedulesBtn = document.getElementById('deleteAllSchedulesBtn');
const scheduleImportFile = document.getElementById('scheduleImportFile');
const uploadTaskTemplateBtn = document.getElementById('uploadTaskTemplateBtn');
const taskTemplateFile = document.getElementById('taskTemplateFile');
const taskTemplateStatus = document.getElementById('taskTemplateStatus');
const reloadTaskTemplateBtn = document.getElementById('reloadTaskTemplateBtn');
const deleteTaskTemplateBtn = document.getElementById('deleteTaskTemplateBtn');
const taskTemplatePreview = document.getElementById('taskTemplatePreview');
const taskTemplatePreviewTitle = document.getElementById('taskTemplatePreviewTitle');
const taskTemplateSheetTabs = document.getElementById('taskTemplateSheetTabs');
const taskTemplateSheetContent = document.getElementById('taskTemplateSheetContent');
const taskExportTemplateCache = new Map();
const scheduleCount = document.getElementById('scheduleCount');
const maintenanceDashboard = document.getElementById('maintenanceDashboard');
const storeVisitDashboard = document.getElementById('storeVisitDashboard');
const maintenanceDueCount = document.getElementById('maintenanceDueCount');
const maintenanceCompletedCount = document.getElementById('maintenanceCompletedCount');
const maintenanceAttentionCount = document.getElementById('maintenanceAttentionCount');
const storeVisitPendingCount = document.getElementById('storeVisitPendingCount');
const storeVisitCompletedCount = document.getElementById('storeVisitCompletedCount');
const storeVisitDelayedCount = document.getElementById('storeVisitDelayedCount');
const storeScheduleHead = document.getElementById('storeScheduleHead');
const maintenanceScheduleHead = document.getElementById('maintenanceScheduleHead');
const employeeTableContainer = document.getElementById('employeeTableContainer');
const employeesCount = document.getElementById('employeesCount');
const employeeSearch = document.getElementById('employeeSearch');
const employeeUnitFilter = document.getElementById('employeeUnitFilter');
const employeeDepartmentFilter = document.getElementById('employeeDepartmentFilter');
const employeePageSizeSelect = document.getElementById('employeePageSize');
const deleteAllEmployeesBtn = document.getElementById('deleteAllEmployeesBtn');
const uploadEmployeesBtn = document.getElementById('uploadEmployeesBtn');
const employeesFileInput = document.getElementById('employeesFile');
const employeePageSummary = document.getElementById('employeePageSummary');
const employeePagination = document.getElementById('employeePagination');
const employeeEditForm = document.getElementById('employeeEditForm');
const employeeEditModal = document.getElementById('employeeEditModal');
const employeesBackBtn = document.getElementById('employeesBackBtn');

// Modal lựa chọn ngày NB
const nbSelectModal = document.getElementById("nbSelectModal");
const closeNbSelectModal = document.getElementById("closeNbSelectModal");
const nbYearSelect = document.getElementById("nbYearSelect");
const nbMonthList = document.getElementById("nbMonthList");
const monthSelectSection = document.getElementById("monthSelectSection");
const calendarSelectSection = document.getElementById("calendarSelectSection");
const nbCalendarDays = document.getElementById("nbCalendarDays");
const nbCalendarTitle = document.getElementById("nbCalendarTitle");
const nbCalendarBack = document.getElementById("nbCalendarBack");
const nbConfirmButton = document.getElementById("nbConfirmButton");
const nbSelectedDatesList = document.getElementById("nbSelectedDatesList");
const nbNoDatesMsg = document.getElementById("nbNoDatesMsg");
const selectNbDayBtn = document.getElementById("selectNbDayBtn");

// Modal lựa chọn ngày NL (new)
const nlSelectModal = document.getElementById("nlSelectModal");
const closeNlSelectModal = document.getElementById("closeNlSelectModal");
const nlYearSelect = document.getElementById("nlYearSelect");
const nlMonthList = document.getElementById("nlMonthList");
const nlMonthSelectSection = document.getElementById("nlMonthSelectSection");
const nlCalendarSelectSection = document.getElementById("nlCalendarSelectSection");
const nlCalendarDays = document.getElementById("nlCalendarDays");
const nlCalendarTitle = document.getElementById("nlCalendarTitle");
const nlCalendarBack = document.getElementById("nlCalendarBack");
const nlConfirmButton = document.getElementById("nlConfirmButton");
const nlSelectedDatesList = document.getElementById("nlSelectedDatesList");
const nlNoDatesMsg = document.getElementById("nlNoDatesMsg");
const selectNlDayBtn = document.getElementById("selectNlDayBtn");

// Modal lựa chọn ngày TL
const tlSelectModal = document.getElementById("tlSelectModal");
const closeTlSelectModal = document.getElementById("closeTlSelectModal");
const tlYearSelect = document.getElementById("tlYearSelect");
const tlMonthList = document.getElementById("tlMonthList");
const tlMonthSelectSection = document.getElementById("tlMonthSelectSection");
const tlCalendarSelectSection = document.getElementById("tlCalendarSelectSection");
const tlCalendarDays = document.getElementById("tlCalendarDays");
const tlCalendarTitle = document.getElementById("tlCalendarTitle");
const tlCalendarBack = document.getElementById("tlCalendarBack");
const tlConfirmButton = document.getElementById("tlConfirmButton");
const tlSelectedDatesList = document.getElementById("tlSelectedDatesList");
const tlNoDatesMsg = document.getElementById("tlNoDatesMsg");
const selectTlDayBtn = document.getElementById("selectTlDayBtn");

// Biến để track selected dates trong modal
let nbTempSelectedDates = []; // Danh sách ngày tạm thời được chọn
let nbSelectedYear = null;
let nbSelectedMonth = null;

let nlTempSelectedDates = []; // Danh sách ngày NL tạm thời
let nlSelectedYear = null;
let nlSelectedMonth = null;

let tlTempSelectedDates = [];
let tlSelectedYear = null;
let tlSelectedMonth = null;

// ========== SEARCH & FILTER VARIABLES ==========
const searchInput = document.getElementById("searchInput");
const searchPeriod = document.getElementById("searchPeriod");
const searchDate = document.getElementById("searchDate");
const searchMonth = document.getElementById("searchMonth");
const searchYear = document.getElementById("searchYear");
const searchBtn = document.getElementById("searchBtn");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const searchFilterSection = document.getElementById("searchFilterSection");
const deleteSelectedMobileBtn = document.getElementById("deleteSelectedMobileBtn");

function syncMobileDeleteActionVisibility() {
    if (!deleteSelectedMobileBtn) return;
    deleteSelectedMobileBtn.hidden = !isAdmin() || !deleteSelect || deleteSelect.style.display === 'none';
}

// Current search state
let currentSearch = {
    search: '',
    period: 'all',
    date: null,
    month: null,
    year: null
};
let taskSearchRequestId = 0;
let taskReminderUnsubscribe = null;
const taskReminderTimers = new Map();
let reminderAudioContext = null;
let tetFireworksTimer = null;

/* ========== BIẾN TOÀN CỤC ========== */
// Ngày hiện tại đang hiển thị trên lịch
let currentDate = new Date();
// Ngày được chọn hiện tại (YYYY-MM-DD)
let selectedDate = null;
let taskDayUnsubscribe = null;
let editingTaskLocation = null;
let editingTaskOriginalData = null;
// Danh sách nhiều ngày được chọn (cho tính năng nhân bản liên tiếp)
let multiDates = [];
// Lưu danh sách các ngày NB (Nghỉ Bù)
let nbDays = {}; // Format: {"YYYY-MM-DD": true}
let nlDays = {}; // Format: {"YYYY-MM-DD": true}  -- ngày Nghỉ lễ
let tlDays = {}; // Format: {"YYYY-MM-DD": true}  -- ngày Trực lễ
let tetDays = {}; // Format: {"YYYY-MM-DD": true} -- ngày Tết

// ---------- user helpers ----------
function getCurrentUser() {
    return JSON.parse(sessionStorage.getItem('user') || 'null');
}
function getCurrentUserId() {
    const u = getCurrentUser();
    return u ? u.key : null;
}

function tasksRef(...parts) {
    const uid = getCurrentUserId();
    return ref(db, `tasks/${uid}${parts.length ? '/' + parts.join('/') : ''}`);
}

const taskLogFields = [
    ['content', 'Công việc'],
    ['description', 'Mô tả'],
    ['requester', 'Người yêu cầu'],
    ['unit', 'Đơn vị'],
    ['assignee', 'Phụ trách'],
    ['startDate', 'Ngày bắt đầu'],
    ['endDate', 'Ngày kết thúc'],
    ['result', 'Kết quả'],
    ['direction', 'Hướng xử lý'],
    ['completion', 'Tiến độ'],
    ['status', 'Trạng thái'],
    ['note', 'Ghi chú'],
    ['category', 'Phân loại'],
    ['priority', 'Ưu tiên'],
    ['reminderAt', 'Thời gian nhắc'],
    ['reminderLead', 'Nhắc trước'],
    ['reminderRepeat', 'Lặp lại'],
    ['reminderEnabled', 'Nhắc nhở']
];

function getTaskLogComparableValue(field, value) {
    if (field === 'reminderEnabled') return Boolean(value);
    if (field === 'reminderLead') return Number(value || 0);
    if (field === 'reminderRepeat') return value || 'none';
    if (field === 'status') return value || 'Chưa bắt đầu';
    if (field === 'completion') return String(value ?? '').replace(/%$/, '').trim();
    return String(value ?? '').trim();
}

function formatTaskLogValue(field, value) {
    if (field === 'reminderEnabled') return value ? 'Bật' : 'Tắt';
    if (field === 'reminderLead') return `${Number(value || 0)} phút`;
    if (field === 'reminderRepeat') {
        return ({ none: 'Không lặp', daily: 'Hằng ngày', weekly: 'Hằng tuần', monthly: 'Hằng tháng' })[value || 'none'] || String(value);
    }

    let text = String(value ?? '').replace(/\s+/g, ' ').trim();
    if (!text) return '—';
    if (field === 'reminderAt') text = text.replace('T', ' ');
    if (field === 'completion' && !text.endsWith('%')) text += '%';
    return text.length > 100 ? `${text.slice(0, 97)}...` : text;
}

function buildTaskChangeDetails(previousTask, nextTask) {
    const changes = taskLogFields.flatMap(([field, label]) => {
        const previousValue = getTaskLogComparableValue(field, previousTask?.[field]);
        const nextValue = getTaskLogComparableValue(field, nextTask?.[field]);
        return previousValue === nextValue
            ? []
            : [`${label}: ${formatTaskLogValue(field, previousTask?.[field])} → ${formatTaskLogValue(field, nextTask?.[field])}`];
    });
    return changes.length ? changes.join('\n') : 'Không có trường dữ liệu nào thay đổi.';
}

function buildTaskSummaryDetails(task, heading) {
    const details = taskLogFields.flatMap(([field, label]) => {
        if (field === 'content' || field === 'reminderEnabled' && !task?.reminderEnabled) return [];
        if (['reminderAt', 'reminderLead', 'reminderRepeat'].includes(field) && !task?.reminderEnabled) return [];
        const value = task?.[field];
        const hasValue = value !== undefined && value !== null && String(value).trim() !== '';
        if (!hasValue && !(task?.reminderEnabled && ['reminderAt', 'reminderLead', 'reminderRepeat'].includes(field))) return [];
        return [`${label}: ${formatTaskLogValue(field, value)}`];
    });
    return [heading, ...details].join('\n');
}

let taskEditLogWarningShown = false;

async function warnTaskEditLogFailure(reason) {
    console.error(reason);
    if (taskEditLogWarningShown) return;
    taskEditLogWarningShown = true;
    await showCustomAlert(
        'Thao tác công việc đã thực hiện, nhưng nhật ký chỉnh sửa chưa ghi được. ' +
        'Vui lòng kiểm tra quyền ghi taskEditLogs trong Firebase Realtime Database Rules.'
    );
}

async function recordTaskEdit(action, task, taskDate, taskId = '', details = '') {
    const user = getCurrentUser();
    if (!user?.key) return;
    const actorRole = user.role || 'member';
    if (actorRole === 'superadmin' &&
        (!auth.currentUser?.uid || verifiedAdminUid !== auth.currentUser.uid)) {
        await warnTaskEditLogFailure('Không thể ghi nhật ký chỉnh sửa: phiên Super Admin chưa được xác thực với Firebase.');
        return;
    }

    const logEntry = {
        actorId: String(user.key),
        actorName: String(user.name || 'Tài khoản không tên'),
        actorRole: String(actorRole),
        action,
        taskId: String(taskId || ''),
        taskContent: String(task?.content || '').slice(0, 200),
        taskDate: String(taskDate || task?.taskDate || ''),
        details: String(details || '').slice(0, 4000),
        timestamp: serverTimestamp()
    };

    try {
        await push(ref(db, 'taskEditLogs'), logEntry);
    } catch (error) {
        await warnTaskEditLogFailure(`Không thể ghi nhật ký chỉnh sửa công việc lên Realtime Database: ${error?.code || error?.message || error}`);
    }
}

function nbRef(...parts) {
    const uid = getCurrentUserId();
    return ref(db, `nbDays/${uid}${parts.length ? '/' + parts.join('/') : ''}`);
}
function nlRef(...parts) {
    const uid = getCurrentUserId();
    return ref(db, `nlDays/${uid}${parts.length ? '/' + parts.join('/') : ''}`);
}
function tlRef(...parts) {
    const uid = getCurrentUserId();
    return ref(db, `tlDays/${uid}${parts.length ? '/' + parts.join('/') : ''}`);
}
function tetRef(...parts) {
    const uid = getCurrentUserId();
    return ref(db, `tetDays/${uid}${parts.length ? '/' + parts.join('/') : ''}`);
}
function scheduleRef(...parts) {
    const uid = getCurrentUserId();
    return ref(db, `storeMaintenanceSchedules/${uid}${parts.length ? '/' + parts.join('/') : ''}`);
}
function nbItScheduleRef(...parts) {
    const uid = getCurrentUserId();
    return ref(db, `nbItSchedules/${uid}${parts.length ? '/' + parts.join('/') : ''}`);
}
function employeesRef(...parts) {
    return ref(db, `employees${parts.length ? '/' + parts.join('/') : ''}`);
}

/* ========== LỊCH ========== */
// Tải danh sách các ngày NB từ Firebase (cấu trúc: nbDays/YYYY/MM/DD)
async function loadNbDays() {
    try {
        const r = nbRef();
        const snap = await get(r);
        nbDays = {};
        if (snap.exists()) {
            snap.forEach(yearSnap => {
                const year = yearSnap.key;
                yearSnap.forEach(monthSnap => {
                    const month = monthSnap.key;
                    monthSnap.forEach(daySnap => {
                        if (daySnap.val() === true) {
                            const dateStr = `${year}-${month}-${daySnap.key}`;
                            nbDays[dateStr] = true;
                        }
                    });
                });
            });
        }
    } catch (e) {
        console.error('Lỗi tải ngày NB:', e);
    }
}

// Tải danh sách các ngày NL từ Firebase (cấu trúc: nlDays/YYYY/MM/DD)
async function loadNlDays() {
    try {
        const r = nlRef();
        const snap = await get(r);
        nlDays = {};
        if (snap.exists()) {
            snap.forEach(yearSnap => {
                const year = yearSnap.key;
                yearSnap.forEach(monthSnap => {
                    const month = monthSnap.key;
                    monthSnap.forEach(daySnap => {
                        if (daySnap.val() === true) {
                            const dateStr = `${year}-${month}-${daySnap.key}`;
                            nlDays[dateStr] = true;
                        }
                    });
                });
            });
        }
    } catch (e) {
        console.error('Lỗi tải ngày NL:', e);
    }
}

// Tải danh sách các ngày TL từ Firebase
async function loadTlDays() {
    try {
        const snap = await get(tlRef());
        tlDays = {};
        if (snap.exists()) {
            snap.forEach(yearSnap => {
                yearSnap.forEach(monthSnap => {
                    monthSnap.forEach(daySnap => {
                        if (daySnap.val() === true) {
                            tlDays[`${yearSnap.key}-${monthSnap.key}-${daySnap.key}`] = true;
                        }
                    });
                });
            });
        }
    } catch (e) {
        console.error('Lỗi tải ngày TL:', e);
    }
}

async function loadTetDays() {
    try {
        const snap = await get(tetRef());
        tetDays = {};
        if (snap.exists()) {
            snap.forEach(yearSnap => {
                yearSnap.forEach(monthSnap => {
                    monthSnap.forEach(daySnap => {
                        if (daySnap.val() === true) {
                            tetDays[`${yearSnap.key}-${monthSnap.key}-${daySnap.key}`] = true;
                        }
                    });
                });
            });
        }
    } catch (e) {
        console.error('Lỗi tải ngày Tết:', e);
    }
}

// Đánh dấu/Bỏ đánh dấu một ngày là NB (cấu trúc: nbDays/YYYY/MM/DD)
async function toggleNbDay(dateStr) {
    try {
        const [year, month, day] = dateStr.split('-');
        const r = nbRef(year, month, day);
        const snap = await get(r);
        if (snap.exists() && snap.val() === true) {
            // Bỏ đánh dấu NB
            await remove(r);
            delete nbDays[dateStr];
            return false;
        } else {
            // Đánh dấu NB
            await set(r, true);
            nbDays[dateStr] = true;
            return true;
        }
    } catch (e) {
        console.error('Lỗi cập nhật ngày NB:', e);
        return false;
    }
}

// Kiểm tra một ngày có phải là NB không
function isNbDay(dateStr) {
    return nbDays[dateStr] === true;
}

// Đánh dấu/Bỏ đánh dấu một ngày là NL (cấu trúc: nlDays/YYYY/MM/DD)
async function toggleNlDay(dateStr) {
    try {
        const [year, month, day] = dateStr.split('-');
        const r = nlRef(year, month, day);
        const snap = await get(r);
        if (snap.exists() && snap.val() === true) {
            // Bỏ đánh dấu NL
            await remove(r);
            delete nlDays[dateStr];
            return false;
        } else {
            // Đánh dấu NL
            await set(r, true);
            nlDays[dateStr] = true;
            return true;
        }
    } catch (e) {
        console.error('Lỗi cập nhật ngày NL:', e);
        return false;
    }
}

// Kiểm tra một ngày có phải là NL không
function isNlDay(dateStr) {
    return nlDays[dateStr] === true;
}

async function toggleTlDay(dateStr) {
    try {
        const [year, month, day] = dateStr.split('-');
        const r = tlRef(year, month, day);
        const snap = await get(r);
        if (snap.exists() && snap.val() === true) {
            await remove(r);
            delete tlDays[dateStr];
            return false;
        }
        await set(r, true);
        tlDays[dateStr] = true;
        return true;
    } catch (e) {
        console.error('Lỗi cập nhật ngày TL:', e);
        return false;
    }
}

function isTlDay(dateStr) {
    return tlDays[dateStr] === true;
}

function isTetDay(dateStr) {
    return tetDays[dateStr] === true;
}

// ========== LỊCH ========== 
// Vẽ lịch tháng và populate tuần dropdown
function jdFromDate(day, month, year) {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    let jd = day + Math.floor((153 * m + 2) / 5) + 365 * y
        + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
    if (jd < 2299161) {
        jd = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
    }
    return jd;
}

function getNewMoonDay(k, timeZone) {
    const t = k / 1236.85;
    const t2 = t * t;
    const t3 = t2 * t;
    const dr = Math.PI / 180;
    let jd = 2415020.75933 + 29.53058868 * k + 0.0001178 * t2 - 0.000000155 * t3;
    jd += 0.00033 * Math.sin((166.56 + 132.87 * t - 0.009173 * t2) * dr);
    const meanAnomaly = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3;
    const moonAnomaly = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3;
    const moonArgument = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3;
    let correction = (0.1734 - 0.000393 * t) * Math.sin(meanAnomaly * dr)
        + 0.0021 * Math.sin(2 * meanAnomaly * dr)
        - 0.4068 * Math.sin(moonAnomaly * dr)
        + 0.0161 * Math.sin(2 * moonAnomaly * dr)
        - 0.0004 * Math.sin(3 * moonAnomaly * dr)
        + 0.0104 * Math.sin(2 * moonArgument * dr)
        - 0.0051 * Math.sin((meanAnomaly + moonAnomaly) * dr)
        - 0.0074 * Math.sin((meanAnomaly - moonAnomaly) * dr)
        + 0.0004 * Math.sin((2 * moonArgument + meanAnomaly) * dr)
        - 0.0004 * Math.sin((2 * moonArgument - meanAnomaly) * dr)
        - 0.0006 * Math.sin((2 * moonArgument + moonAnomaly) * dr)
        + 0.0010 * Math.sin((2 * moonArgument - moonAnomaly) * dr)
        + 0.0005 * Math.sin((2 * moonAnomaly + meanAnomaly) * dr);
    const deltaT = t < -11
        ? 0.001 + 0.000839 * t + 0.0002261 * t2 - 0.00000845 * t3 - 0.000000081 * t * t3
        : -0.000278 + 0.000265 * t + 0.000262 * t2;
    return Math.floor(jd + correction - deltaT + 0.5 + timeZone / 24);
}

function getSunLongitude(dayNumber, timeZone) {
    const t = (dayNumber - 2451545.5 - timeZone / 24) / 36525;
    const t2 = t * t;
    const dr = Math.PI / 180;
    const meanAnomaly = 357.52910 + 35999.05030 * t - 0.0001559 * t2 - 0.00000048 * t * t2;
    const meanLongitude = 280.46645 + 36000.76983 * t + 0.0003032 * t2;
    const longitude = meanLongitude + (1.914600 - 0.004817 * t - 0.000014 * t2) * Math.sin(dr * meanAnomaly)
        + (0.019993 - 0.000101 * t) * Math.sin(2 * dr * meanAnomaly)
        + 0.000290 * Math.sin(3 * dr * meanAnomaly);
    return Math.floor(((longitude % 360) + 360) % 360 / 30);
}

function getLunarMonth11(year, timeZone) {
    const off = jdFromDate(31, 12, year) - 2415021;
    const k = Math.floor(off / 29.530588853);
    let monthStart = getNewMoonDay(k, timeZone);
    if (getSunLongitude(monthStart, timeZone) >= 9) {
        monthStart = getNewMoonDay(k - 1, timeZone);
    }
    return monthStart;
}

function getLeapMonthOffset(monthStart, timeZone) {
    const k = Math.floor(0.5 + (monthStart - 2415021.076998695) / 29.530588853);
    let last = 0;
    let arc = getSunLongitude(getNewMoonDay(k + 1, timeZone), timeZone);
    let i = 1;
    while (arc !== last && i < 14) {
        last = arc;
        i++;
        arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    }
    return i - 1;
}

function convertSolarToLunar(day, month, year, timeZone = 7) {
    const dayNumber = jdFromDate(day, month, year);
    let k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
    let monthStart = getNewMoonDay(k, timeZone);
    while (monthStart > dayNumber) {
        k--;
        monthStart = getNewMoonDay(k, timeZone);
    }
    let nextMonthStart = getNewMoonDay(k + 1, timeZone);
    while (nextMonthStart <= dayNumber) {
        k++;
        monthStart = nextMonthStart;
        nextMonthStart = getNewMoonDay(k + 1, timeZone);
    }

    let month11 = getLunarMonth11(year, timeZone);
    let nextMonth11 = month11;
    let lunarYear;
    if (month11 >= monthStart) {
        lunarYear = year;
        month11 = getLunarMonth11(year - 1, timeZone);
    } else {
        lunarYear = year + 1;
        nextMonth11 = getLunarMonth11(year + 1, timeZone);
    }

    const lunarDay = dayNumber - monthStart + 1;
    const monthDiff = Math.floor((monthStart - month11) / 29);
    let lunarMonth = monthDiff + 11;
    let isLeapMonth = false;
    if (nextMonth11 - month11 > 365) {
        const leapMonthOffset = getLeapMonthOffset(month11, timeZone);
        if (monthDiff >= leapMonthOffset) {
            lunarMonth = monthDiff + 10;
            isLeapMonth = monthDiff === leapMonthOffset;
        }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && monthDiff < 4) lunarYear--;

    return { day: lunarDay, month: lunarMonth, year: lunarYear, isLeapMonth };
}

function isLunarNewYear(day, month, year) {
    const lunarDate = convertSolarToLunar(day, month, year);
    return lunarDate.day === 1 && lunarDate.month === 1 && !lunarDate.isLeapMonth;
}

function isLunarTetPeriod(day, month, year) {
    const lunarDate = convertSolarToLunar(day, month, year);
    const isLunarYearEnd = (lunarDate.day === 29 || lunarDate.day === 30) && lunarDate.month === 12 && !lunarDate.isLeapMonth;
    const isNewYearDays = lunarDate.month === 1 && lunarDate.day >= 1 && lunarDate.day <= 3 && !lunarDate.isLeapMonth;
    return isLunarYearEnd || isNewYearDays;
}

function renderCalendar() {
    const y = currentDate.getFullYear();
    const m = currentDate.getMonth();

    monthYear.innerText = `Tháng ${m + 1} - ${y}`;

    const first = (new Date(y, m, 1).getDay() + 6) % 7;
    const last = new Date(y, m + 1, 0).getDate();

    calendarDiv.innerHTML = "";

    // Thêm ô trống cho ngày của tháng trước
    for (let i = 0; i < first; i++) calendarDiv.innerHTML += "<div></div>";

    // Thêm các ngày của tháng
    for (let d = 1; d <= last; d++) {
        const ds = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const div = document.createElement("div");
        div.className = "day";
        const lunarDate = convertSolarToLunar(d, m + 1, y);
        const lunarLabel = lunarDate.day === 1
            ? `${lunarDate.day}/${lunarDate.month}${lunarDate.isLeapMonth ? '*' : ''}`
            : String(lunarDate.day);
        div.dataset.date = ds;
        div.setAttribute("aria-label", `${d}/${m + 1}/${y}, ngày ${lunarDate.day} tháng ${lunarDate.month}${lunarDate.isLeapMonth ? ' nhuận' : ''} âm lịch`);
        div.title = `Âm lịch: ${lunarDate.day}/${lunarDate.month}/${lunarDate.year}${lunarDate.isLeapMonth ? ' (tháng nhuận)' : ''}`;
        div.innerHTML = `<span class="solar-day-number">${d}</span><span class="lunar-day-number">${lunarLabel}</span>`;
        div.onclick = () => selectDate(ds, div);

        if (isLunarTetPeriod(d, m + 1, y)) {
            div.classList.add('lunar-new-year', 'lunar-tet-period');
            div.title = `TẾT NGUYÊN ĐÁN - Âm lịch: ${lunarDate.day}/${lunarDate.month}/${lunarDate.year}`;
            div.setAttribute("aria-label", `${d}/${m + 1}/${y}, Tết Nguyên đán - âm lịch ${lunarDate.day}/${lunarDate.month}`);
        }

        // đánh dấu NB / NL bằng màu sắc nền và viền (không hiển thị chữ)
        if (isNbDay(ds)) {
            div.classList.add('nb-day');
        }
        if (isNlDay(ds)) {
            div.classList.add('nl-day');
        }
        if (isTlDay(ds)) {
            div.classList.add('tl-day');
        }
        if (isTetDay(ds)) {
            div.classList.add('tet-day');
        }

        // Đánh dấu hôm nay
        const today = new Date();
        if (d === today.getDate() && m === today.getMonth() && y === today.getFullYear()) {
            div.classList.add("today");
        }

        calendarDiv.appendChild(div);
    }

    // Cập nhật dropdown tuần để hiển thị các tuần của tháng hiện tại
    try {
        populateWeekSelect(`${y}-${pad(m + 1)}-01`);
    } catch (e) { console.error(e); }

    // Tự động chọn một ngày sau khi vẽ:
    // - Nếu tháng được vẽ là tháng hiện tại, chọn hôm nay
    // - Ngược lại, chọn ngày 1 của tháng đó
    try {
        const now = new Date();
        const chooseDay = (y === now.getFullYear() && m === now.getMonth()) ? now.getDate() : 1;
        const chosenDateStr = `${y}-${pad(m + 1)}-${pad(chooseDay)}`;
        const dayEls = calendarDiv.querySelectorAll('.day');
        dayEls.forEach(dayEl => {
            if (dayEl.dataset.date === chosenDateStr) {
                selectDate(chosenDateStr, dayEl);
            }
        });
    } catch (e) { console.error(e); }
}

// Chuyển số sang chuỗi có 2 chữ số (01, 02, ...)
function pad(n) { return String(n).padStart(2, "0"); }

// ========== HỖ TRỢ NGÀY THÁNG ==========

// trả về chỉ phần ngày (2 chữ số) từ chuỗi YYYY-MM-DD hoặc DD-MM-YYYY
function formatDayOnly(ds) {
    if (!ds && ds !== 0) return ds;
    const s = String(ds).trim();
    // nếu là kiểu đầy đủ Y-M-D
    const parts = s.split("-");
    if (parts.length === 3) {
        // phần thứ 3 là ngày
        return pad(Number(parts[2]));
    }
    // nếu chỉ là số hoặc DD/MM/YYYY dạng được trước đó
    if (/^\d{1,2}$/.test(s)) {
        return pad(Number(s));
    }
    // mặc định trả về nguyên văn
    return s;
}

// ========== XUẤT XLSX ==========
// Các cột có thể xuất (theo thứ tự trình bày trong bảng)
const ALL_EXPORT_COLUMNS = ["STT", "Công việc", "Mô tả", "Người yêu cầu", "Đơn vị", "Phụ trách", "Ngày bắt đầu", "Ngày kết thúc", "Kết quả", "Hướng xử lý", "Trạng thái", "% Hoàn thành", "Ghi chú"];

function formatExportHeader(header) {
    return String(header).toUpperCase();
}

/**
 * Viết một mảng dữ liệu (array of arrays) thành file xlsx và tải xuống.
 * `header` là mảng tiêu đề cột, `rows` là mảng hàng tương ứng.
 */
// Tính toán chiều rộng cột dựa trên nội dung (số ký tự lớn nhất)
function computeColWidths(header, rows) {
    const widths = [];
    const MAX_CONTENT = 50;
    for (let c = 0; c < header.length; c++) {
        let max = header[c] ? String(header[c]).length : 0;
        for (let r = 0; r < rows.length; r++) {
            const cell = rows[r][c];
            if (cell != null) {
                const len = String(cell).length;
                if (len > max) max = len;
            }
        }
        max = Math.min(max, MAX_CONTENT);
        // thêm một chút padding
        widths[c] = max + 2;
    }
    return widths;
}

function addExportWorksheet(workbook, name, header, rows) {
    const worksheet = workbook.addWorksheet(name);
    worksheet.addRow(header.map(formatExportHeader));
    rows.forEach(row => worksheet.addRow(row));
    worksheet.columns = computeColWidths(header, rows);
    worksheet.views = [{ state: 'frozen', ySplit: 1, topLeftCell: 'A2' }];
    worksheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: rows.length + 1, column: header.length }
    };
    worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
        row.eachCell({ includeEmpty: true }, cell => {
            cell.alignment = { ...cell.alignment, wrapText: true, vertical: 'top' };
            if (rowNumber === 1) cell.font = { ...cell.font, bold: true };
        });
    });
    return worksheet;
}

const taskTemplateHeaderAliases = {
    number: ['stt', 'sothutu', 'number', 'no'],
    date: ['ngay', 'date', 'workdate', 'ngaycongviec'],
    content: ['congviec', 'task', 'taskname', 'noidungcongviec'],
    description: ['mota', 'description'],
    requester: ['nguoiyeucau', 'requester', 'requestedby'],
    unit: ['donvi', 'unit', 'department'],
    assignee: ['phutrach', 'nguoiphutrach', 'assignee', 'personincharge'],
    startDate: ['ngaybatdau', 'startdate', 'fromdate'],
    endDate: ['ngayketthuc', 'enddate', 'todate'],
    result: ['ketqua', 'result'],
    direction: ['huongxuly', 'direction', 'action'],
    status: ['trangthai', 'status'],
    completion: ['hoanthanh', 'completion', 'percentcomplete'],
    note: ['ghichu', 'note']
};

function resolveTaskTemplateField(value) {
    const header = normalizeEmployeeText(String(value ?? '')).replace(/[^a-z0-9]/g, '');
    return Object.keys(taskTemplateHeaderAliases).find(field =>
        taskTemplateHeaderAliases[field].some(alias =>
            alias.replace(/[^a-z0-9]/g, '') === header
        )
    ) || null;
}

function getTaskTemplateColumns(worksheet) {
    const headerRow = worksheet.getRow(1);
    const columns = [];
    for (let column = 1; column <= headerRow.cellCount; column++) {
        const field = resolveTaskTemplateField(headerRow.getCell(column).text);
        if (field) columns.push({ column, field });
    }
    if (!columns.length) {
        throw new Error('Mẫu Excel cần có tiêu đề cột công việc ở dòng đầu tiên.');
    }
    return columns;
}

async function loadTaskExportTemplateBytes() {
    if (taskExportTemplateCache.has('task')) return taskExportTemplateCache.get('task');
    const templatePromise = (async () => {
        const snapshot = await withTaskTemplateTimeout(
            get(ref(db, 'taskExportTemplates/task')),
            'Hết thời gian chờ đọc file mẫu từ cơ sở dữ liệu.'
        );
        if (!snapshot.exists()) return null;
        const savedTemplate = snapshot.val();
        if (!savedTemplate || typeof savedTemplate.data !== 'string') {
            throw new Error('Dữ liệu file mẫu đã lưu không hợp lệ.');
        }
        return base64ToArrayBuffer(savedTemplate.data);
    })();
    taskExportTemplateCache.set('task', templatePromise);
    try {
        return await templatePromise;
    } catch (error) {
        taskExportTemplateCache.delete('task');
        throw error;
    }
}

function withTaskTemplateTimeout(operation, message) {
    let timeoutId;
    return Promise.race([
        operation,
        new Promise((_, reject) => {
            timeoutId = setTimeout(() => reject(new Error(message)), 20000);
        })
    ]).finally(() => clearTimeout(timeoutId));
}

function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    const chunkSize = 0x8000;
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
    }
    return btoa(binary);
}

function base64ToArrayBuffer(value) {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) {
        bytes[index] = binary.charCodeAt(index);
    }
    return bytes.buffer;
}

async function refreshTaskTemplateStatus(forceReload = false) {
    if (!taskTemplateStatus) return;
    if (forceReload) taskExportTemplateCache.delete('task');
    taskTemplateStatus.textContent = 'Đang kiểm tra file mẫu đã lưu...';
    try {
        const bytes = await loadTaskExportTemplateBytes();
        if (!bytes) {
            taskTemplateStatus.textContent = 'Chưa có file mẫu. Hãy tải mẫu Excel lên trước khi xuất Công việc.';
            clearTaskTemplatePreview();
            return;
        }
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(bytes.slice(0));
        if (!workbook.worksheets.length) throw new Error('File mẫu không có sheet.');
        taskTemplateStatus.textContent = `Đã có file mẫu trên hệ thống (${workbook.worksheets.length} sheet); có thể xuất Công việc.`;
        renderTaskTemplatePreview(workbook);
    } catch (error) {
        console.error('Lỗi kiểm tra file mẫu Công việc:', error);
        taskTemplateStatus.textContent = `Không kiểm tra được file mẫu: ${error?.message || String(error)}`;
        clearTaskTemplatePreview();
    }
}

async function deleteTaskExportTemplate() {
    if (!isAdmin()) throw new Error('Bạn không có quyền xóa file mẫu.');
    await withTaskTemplateTimeout(
        remove(ref(db, 'taskExportTemplates/task')),
        'Hết thời gian chờ xóa file mẫu. Vui lòng kiểm tra kết nối hoặc quyền ghi cơ sở dữ liệu.'
    );
    taskExportTemplateCache.delete('task');
    clearTaskTemplatePreview();
}

function clearTaskTemplatePreview() {
    if (taskTemplatePreview) taskTemplatePreview.hidden = true;
    if (taskTemplatePreviewTitle) taskTemplatePreviewTitle.textContent = '';
    if (taskTemplateSheetTabs) taskTemplateSheetTabs.replaceChildren();
    if (taskTemplateSheetContent) taskTemplateSheetContent.replaceChildren();
}

function formatTemplateDate(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
    return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}

function getTemplateCellText(cell, worksheet, workbook) {
    const value = cell.value;
    if (value && typeof value === 'object' && 'formula' in value) {
        const formula = String(value.formula).replace(/^=/, '');
        const countIfMatch = formula.match(/^COUNTIF\(\s*(?:'((?:[^']|'')+)'|([^!]+))!\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)\s*,\s*\$?([A-Z]+)\$?(\d+)\s*\)$/i);
        if (countIfMatch && workbook) {
            const sourceSheetName = (countIfMatch[1] || countIfMatch[2]).replace(/''/g, "'");
            const sourceWorksheet = workbook.getWorksheet(sourceSheetName);
            const columnNumber = letters => [...letters.toUpperCase()].reduce((number, letter) =>
                number * 26 + letter.charCodeAt(0) - 64, 0);
            if (sourceWorksheet) {
                const startColumn = columnNumber(countIfMatch[3]);
                const startRow = Number(countIfMatch[4]);
                const endColumn = columnNumber(countIfMatch[5]);
                const endRow = Number(countIfMatch[6]);
                const criteria = worksheet.getCell(`${countIfMatch[7]}${countIfMatch[8]}`).value;
                const criteriaValue = criteria && typeof criteria === 'object' && 'result' in criteria
                    ? criteria.result
                    : criteria;
                const normalizedCriteria = String(criteriaValue ?? '').toLocaleLowerCase();
                let count = 0;
                for (let row = startRow; row <= endRow; row++) {
                    for (let column = startColumn; column <= endColumn; column++) {
                        const sourceValue = sourceWorksheet.getCell(row, column).value;
                        const comparableValue = sourceValue && typeof sourceValue === 'object' && 'result' in sourceValue
                            ? sourceValue.result
                            : sourceValue;
                        if (String(comparableValue ?? '').toLocaleLowerCase() === normalizedCriteria) count++;
                    }
                }
                return String(count);
            }
        }
        const formattedResultDate = formatTemplateDate(value.result);
        if (formattedResultDate) return formattedResultDate;
        if (value.result !== undefined && value.result !== null) return String(value.result);
        return `=${value.formula}`;
    }
    const formattedDate = formatTemplateDate(value);
    if (formattedDate) return formattedDate;
    if (typeof cell.text === 'string' && cell.text !== '') return cell.text;
    if (value && typeof value === 'object' && 'text' in value) return String(value.text ?? '');
    return value === null || value === undefined ? '' : String(value);
}

function renderTaskTemplatePreview(workbook) {
    if (!taskTemplatePreview || !taskTemplateSheetTabs || !taskTemplateSheetContent) return;
    taskTemplatePreview.hidden = false;
    taskTemplatePreviewTitle.textContent = `NỘI DUNG FILE MẪU (${workbook.worksheets.length} SHEET)`;
    taskTemplateSheetTabs.replaceChildren();
    taskTemplateSheetContent.replaceChildren();

    workbook.worksheets.forEach((worksheet, sheetIndex) => {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'task-template-sheet-tab';
        tab.id = `taskTemplateSheetTab${sheetIndex}`;
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', 'taskTemplateSheetContent');
        tab.textContent = worksheet.name;
        tab.addEventListener('click', () => {
            taskTemplateSheetTabs.querySelectorAll('[role="tab"]').forEach(existingTab => {
                existingTab.setAttribute('aria-selected', String(existingTab === tab));
            });
            renderTaskTemplateSheet(worksheet, workbook);
        });
        taskTemplateSheetTabs.appendChild(tab);
    });

    taskTemplateSheetTabs.firstElementChild?.setAttribute('aria-selected', 'true');
    renderTaskTemplateSheet(workbook.worksheets[0], workbook);
}

function renderTaskTemplateSheet(worksheet, workbook) {
    if (!taskTemplateSheetContent) return;
    taskTemplateSheetContent.replaceChildren();

    let lastRow = 0;
    let lastColumn = 0;
    worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        row.eachCell({ includeEmpty: false }, (cell, columnNumber) => {
            if (getTemplateCellText(cell, worksheet, workbook).trim()) {
                lastRow = Math.max(lastRow, rowNumber);
                lastColumn = Math.max(lastColumn, columnNumber);
            }
        });
    });

    if (!lastRow || !lastColumn) {
        const emptyMessage = document.createElement('p');
        emptyMessage.className = 'task-template-empty';
        emptyMessage.textContent = 'Sheet này chưa có nội dung.';
        taskTemplateSheetContent.appendChild(emptyMessage);
        return;
    }

    const tableWrap = document.createElement('div');
    tableWrap.className = 'task-template-table-wrap';
    const table = document.createElement('table');
    table.className = 'task-template-table';
    const tbody = document.createElement('tbody');
    const headers = Array.from({ length: lastColumn }, (_, index) => {
        const text = getTemplateCellText(worksheet.getRow(1).getCell(index + 1), worksheet, workbook).trim();
        return {
            label: text || `Cột ${index + 1}`,
            field: resolveTaskTemplateField(text)
        };
    });
    for (let rowNumber = 1; rowNumber <= lastRow; rowNumber++) {
        const rowElement = document.createElement('tr');
        const sourceRow = worksheet.getRow(rowNumber);
        for (let columnNumber = 1; columnNumber <= lastColumn; columnNumber++) {
            const cell = document.createElement(rowNumber === 1 ? 'th' : 'td');
            if (rowNumber === 1) cell.scope = 'col';
            cell.textContent = getTemplateCellText(sourceRow.getCell(columnNumber), worksheet, workbook);
            rowElement.appendChild(cell);
        }
        tbody.appendChild(rowElement);
    }
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    taskTemplateSheetContent.appendChild(tableWrap);

    const cards = document.createElement('div');
    cards.className = 'task-template-mobile-cards';
    cards.setAttribute('aria-label', `Nội dung sheet ${worksheet.name}`);
    for (let rowNumber = 2; rowNumber <= lastRow; rowNumber++) {
        const values = headers.map((_, index) =>
            getTemplateCellText(worksheet.getRow(rowNumber).getCell(index + 1), worksheet, workbook).trim()
        );
        if (!values.some(Boolean)) continue;

        let titleIndex = headers.findIndex((header, index) => header.field === 'content' && values[index]);
        if (titleIndex === -1) {
            titleIndex = headers.findIndex((header, index) =>
                values[index] && header.field !== 'number' && header.field !== 'date' && header.field !== 'startDate'
            );
        }
        if (titleIndex === -1) titleIndex = values.findIndex(Boolean);

        const card = document.createElement('article');
        card.className = 'task-template-mobile-card';
        const heading = document.createElement('div');
        heading.className = 'task-template-mobile-card-heading';

        const numberIndex = headers.findIndex((header, index) => header.field === 'number' && values[index]);
        if (numberIndex !== -1) {
            const number = document.createElement('span');
            number.className = 'task-template-mobile-card-number';
            number.textContent = `${headers[numberIndex].label}: ${values[numberIndex]}`;
            heading.appendChild(number);
        }
        const dateIndex = headers.findIndex((header, index) =>
            (header.field === 'date' || header.field === 'startDate') && values[index]
        );
        if (dateIndex !== -1) {
            const date = document.createElement('span');
            date.className = 'task-template-mobile-card-date';
            date.textContent = values[dateIndex];
            heading.appendChild(date);
        }

        const title = document.createElement('h5');
        title.className = 'task-template-mobile-card-title';
        title.textContent = values[titleIndex];
        card.append(heading, title);

        const details = document.createElement('details');
        details.className = 'task-template-mobile-card-more';
        const summary = document.createElement('summary');
        const detailList = document.createElement('dl');
        detailList.className = 'task-template-mobile-card-details';
        values.forEach((value, index) => {
            if (!value || index === titleIndex || index === numberIndex || index === dateIndex) return;
            const item = document.createElement('div');
            const label = document.createElement('dt');
            label.textContent = headers[index].label;
            const detailValue = document.createElement('dd');
            detailValue.textContent = value;
            item.append(label, detailValue);
            detailList.appendChild(item);
        });
        if (detailList.childElementCount) {
            summary.textContent = `Xem chi tiết (${detailList.childElementCount})`;
            details.append(summary, detailList);
            card.appendChild(details);
        }
        cards.appendChild(card);
    }
    tableWrap.after(cards);
}

async function loadTaskExportTemplate() {
    const bytes = await loadTaskExportTemplateBytes();
    if (!bytes) return null;
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(bytes.slice(0));
    const worksheet = workbook.worksheets[0];
    if (!worksheet) throw new Error('Mẫu Excel không có trang tính.');
    return { workbook, worksheet, columns: getTaskTemplateColumns(worksheet) };
}

async function uploadTaskExportTemplate(file) {
    if (!isAdmin()) throw new Error('Bạn không có quyền tải mẫu xuất lên.');
    if (!file || !/\.xlsx$/i.test(file.name)) throw new Error('Mẫu xuất phải là tệp Excel định dạng .xlsx.');
    if (file.size > 5 * 1024 * 1024) throw new Error('Mẫu Excel không được vượt quá 5 MB.');
    showLoading('Đang kiểm tra file mẫu Excel...');
    await new Promise(resolve => requestAnimationFrame(resolve));
    const bytes = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(bytes.slice(0));
    const worksheet = workbook.worksheets[0];
    if (!worksheet) throw new Error('Mẫu Excel không có trang tính.');
    getTaskTemplateColumns(worksheet);
    showLoading('Đang lưu file mẫu lên hệ thống...');
    await withTaskTemplateTimeout(
        set(ref(db, 'taskExportTemplates/task'), {
            fileName: file.name,
            contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            data: arrayBufferToBase64(bytes),
            updatedAt: Date.now()
        }),
        'Hết thời gian chờ lưu file mẫu. Vui lòng kiểm tra kết nối hoặc quyền ghi cơ sở dữ liệu.'
    );
    taskExportTemplateCache.set('task', Promise.resolve(bytes));
}

function applyTaskRowsToTemplate(template, headers, rows) {
    const { worksheet, columns } = template;
    const headerRow = worksheet.getRow(1);
    const outputIndexes = new Map();
    headers.forEach((header, index) => {
        const field = resolveTaskTemplateField(header);
        if (field) outputIndexes.set(field, index);
    });
    const missingHeaders = headers.filter(header => {
        const field = resolveTaskTemplateField(header);
        return field && !columns.some(column => column.field === field);
    });
    if (missingHeaders.length) {
        throw new Error(`Mẫu Excel thiếu cột: ${missingHeaders.join(', ')}.`);
    }

    for (let column = 1; column <= headerRow.cellCount; column++) {
        const cell = headerRow.getCell(column);
        if (cell.value !== null && cell.value !== undefined && String(cell.text).trim()) {
            cell.value = String(cell.text).toLocaleUpperCase('vi');
            cell.font = { ...cell.font, bold: true };
            cell.alignment = { ...cell.alignment, wrapText: true, vertical: 'top' };
        }
    }
    const templateDataRow = worksheet.getRow(2);
    const templateRowHeight = templateDataRow.height;
    const templateStyles = [];
    for (let column = 1; column <= headerRow.cellCount; column++) {
        templateStyles[column] = JSON.parse(JSON.stringify(templateDataRow.getCell(column).style || {}));
    }
    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
        worksheet.getRow(rowNumber).eachCell({ includeEmpty: true }, cell => { cell.value = null; });
    }

    rows.forEach((values, index) => {
        const row = worksheet.getRow(index + 2);
        if (templateRowHeight) row.height = templateRowHeight;
        for (let column = 1; column <= headerRow.cellCount; column++) {
            row.getCell(column).style = JSON.parse(JSON.stringify(templateStyles[column] || {}));
        }
        columns.forEach(({ column, field }) => {
            const outputIndex = outputIndexes.get(field);
            row.getCell(column).value = outputIndex === undefined ? '' : (values[outputIndex] ?? '');
        });
        row.eachCell({ includeEmpty: true }, cell => {
            cell.alignment = { ...cell.alignment, wrapText: true, vertical: 'top' };
            cell.font = { ...cell.font, bold: false };
        });
    });

    worksheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: rows.length + 1, column: headerRow.cellCount }
    };
    worksheet.views = [{ state: 'frozen', xSplit: 0, ySplit: 1, topLeftCell: 'A2' }];
}

async function createTaskExportWorkbook(header, rows, options = {}) {
    const template = await loadTaskExportTemplate();
    if (!template) {
        throw new Error('Chưa có file mẫu xuất Công việc. Vui lòng vào mục “Mẫu” và tải file mẫu lên trước.');
    }

    const worksheet = template.worksheet;
    applyTaskRowsToTemplate(template, header, rows);
    configureTaskExportSheets(template.workbook, worksheet, options);
    return { workbook: template.workbook, worksheet };
}

function configureTaskExportSheets(workbook, mainWorksheet, options) {
    const reportType = options.reportType || 'day';
    let mainSheetName;
    let planSheetName = '';
    let summarySheet = null;
    let planSheet = null;

    if (reportType === 'week' || reportType === 'month') {
        summarySheet = workbook.worksheets.find(worksheet =>
            normalizeEmployeeText(worksheet.name).replace(/[^a-z0-9]/g, '') === 'tonghop'
        );
        planSheet = workbook.worksheets.find(worksheet =>
            normalizeEmployeeText(worksheet.name).replace(/[^a-z0-9]/g, '').includes('kehoach')
        );
        if (!summarySheet || !planSheet || summarySheet === mainWorksheet || planSheet === mainWorksheet || planSheet === summarySheet) {
            throw new Error('Mẫu tuần/tháng cần có 3 sheet riêng: Báo cáo, Kế hoạch và Tổng hợp.');
        }
        mainSheetName = reportType === 'week' ? 'Báo cáo tuần' : 'Báo cáo tháng';
        planSheetName = reportType === 'week' ? 'Kế hoạch tuần tới' : 'Kế hoạch tháng tới';
    } else if (reportType === 'range') {
        mainSheetName = `BC từ ${formatDisplayDate(options.startDate)} đến ${formatDisplayDate(options.endDate)}`;
    } else {
        mainSheetName = `Báo cáo ngày ${formatDisplayDate(options.startDate || selectedDate)}`;
    }
    mainSheetName = mainSheetName.replace(/[\\/*?:[\]]/g, '-').slice(0, 31);

    const retainedSheets = reportType === 'week' || reportType === 'month'
        ? [mainWorksheet, planSheet, summarySheet]
        : [mainWorksheet];
    workbook.worksheets.slice().forEach(worksheet => {
        if (!retainedSheets.includes(worksheet)) workbook.removeWorksheet(worksheet.id);
    });

    retainedSheets.forEach((worksheet, index) => {
        worksheet.name = `__export_${index + 1}__`;
    });
    mainWorksheet.name = mainSheetName;
    if (planSheet) planSheet.name = planSheetName;
    if (summarySheet) summarySheet.name = 'Tổng hợp';
}

async function downloadTaskWorkbook(workbook, filename) {
    const buffer = await workbook.xlsx.writeBuffer();
    const file = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function writeDataToXLSX(header, rows, options = {}) {
    const { workbook } = await createTaskExportWorkbook(header, rows, options);
    const now = new Date();
    const filename = `tasks_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}.xlsx`;
    await downloadTaskWorkbook(workbook, filename);
}

// ==== IMPORT XLSX FUNCTIONS ====
// Nhận 1 chuỗi ngày từ sheet name hoặc cell, cố parse thành YYYY-MM-DD hoặc chỉ ngày (DD)
function normalizeDateString(s) {
    if (!s && s !== 0) return null;
    s = String(s).trim();
    // ngày chỉ gồm 1-2 chữ số
    const dayOnlyMatch = s.match(/^(\d{1,2})$/);
    if (dayOnlyMatch) {
        return pad(Number(dayOnlyMatch[1]));
    }
    // nếu đã ở dạng YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    // dạng DD-MM-YYYY
    const dmy = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
    if (dmy) {
        const dd = pad(Number(dmy[1]));
        const mm = pad(Number(dmy[2]));
        const yy = dmy[3];
        return `${yy}-${mm}-${dd}`;
    }
    // dạng DD/MM/YYYY
    const dmy2 = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (dmy2) {
        const dd = pad(Number(dmy2[1]));
        const mm = pad(Number(dmy2[2]));
        const yy = dmy2[3];
        return `${yy}-${mm}-${dd}`;
    }
    // dạng Excel serial (number) — best-effort
    if (!isNaN(Number(s))) {
        try {
            const v = Number(s);
            const date = new Date((v - 25569) * 86400 * 1000);
            return toYMDLocal(date);
        } catch (e) { }
    }
    return null;
}

function isValidYmd(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || '')) return false;
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;
}

function inferUniqueDayInRange(day, startDate, endDate) {
    if (!isValidYmd(startDate) || !isValidYmd(endDate) || startDate > endDate) return null;
    const candidates = [];
    const cursor = parseYMD(`${startDate.slice(0, 7)}-01`);
    const rangeLast = parseYMD(endDate);
    while (cursor <= rangeLast) {
        const candidate = `${toYMDLocal(cursor).slice(0, 7)}-${day}`;
        if (isValidYmd(candidate) && candidate >= startDate && candidate <= endDate) {
            candidates.push(candidate);
        }
        cursor.setMonth(cursor.getMonth() + 1);
    }
    return candidates.length === 1 ? candidates[0] : null;
}

// Parse date from sheet name like '24-02-2026' or '2026-02-24'
function parseDateFromSheetName(name) {
    if (!name) return null;
    const n = name.trim();
    // normalize will now also handle day-only strings
    const d = normalizeDateString(n);
    return d;
}

// Import workbook (ArrayBuffer) and push tasks to Firebase
async function importWorkbookArrayBuffer(ab, filename, importType, importValue) {
    if (!isAdmin()) { await showCustomAlert('Chỉ admin mới có quyền nhập công việc'); return; }
    showLoading();
    try {
        const wb = XLSX.read(ab, { type: 'array' });
        let total = 0;
        let skipped = 0;
        const range = importType === 'range' && importValue
            ? importValue.split('|')
            : null;
        const rangeStart = range && range.length === 2 ? range[0] : null;
        const rangeEnd = range && range.length === 2 ? range[1] : null;
        if (importType === 'range' &&
            (!isValidYmd(rangeStart) || !isValidYmd(rangeEnd) || rangeStart > rangeEnd)) {
            throw new Error('Khoảng ngày nhập không hợp lệ.');
        }
        // iterate sheets
        for (const sheetName of wb.SheetNames) {
            const ws = wb.Sheets[sheetName];
            // get rows as arrays
            const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
            if (!aoa || aoa.length < 2) continue; // no data
            const header = aoa[0].map(h => String(h).trim().toLowerCase());
            const idxMap = {};
            header.forEach((h, i) => { idxMap[h] = i; });

            // determine date for this sheet if possible (could be full or just day)
            let sheetDate = parseDateFromSheetName(sheetName);
            // if not parseable and only one sheet, try infer from filename (tasks_YYYYMMDD)
            if (!sheetDate && wb.SheetNames.length === 1 && filename) {
                const m = filename.match(/(\d{4})(\d{2})(\d{2})/);
                if (m) sheetDate = `${m[1]}-${m[2]}-${m[3]}`;
            }

            // If importType defines a default date (week/month) and no per-row date,
            // use importValue to compute a default date for rows without 'Ngày'
            let importDefaultDate = null;
            if ((!sheetDate || /^\d{1,2}$/.test(sheetDate)) && importType) {
                if (importType === 'week' && importValue) {
                    // importValue expected as 'YYYY|MM|weekN'
                    const parts = importValue.split('|');
                    if (parts.length === 3) {
                        const yy = Number(parts[0]);
                        const mm = Number(parts[1]);
                        const wkPart = parts[2];
                        // wkPart may be 'week1' or a number like '1'
                        let wkNum = 1;
                        const m = wkPart.match(/\d+/);
                        if (m) wkNum = Number(m[0]);
                        const we = getWeekStartEnd(yy, mm, wkNum);
                        importDefaultDate = we.startDate;
                    }
                } else if (importType === 'month' && importValue) {
                    // importValue expected as 'YYYY-MM'
                    const [yy, mm] = importValue.split('-');
                    if (yy && mm) importDefaultDate = `${yy}-${mm}-01`;
                }
            }

            for (let r = 1; r < aoa.length; r++) {
                const row = aoa[r];
                // skip empty rows
                if (!row || row.every(c => (c === null || c === undefined || String(c).trim() === ''))) continue;
                // determine date for this row: prefer 'Ngày' column
                let dateVal = null;
                if (idxMap['ngày'] !== undefined) {
                    const normalizedDate = normalizeDateString(row[idxMap['ngày']]);
                    if (normalizedDate && !/^\d{2}$/.test(normalizedDate)) dateVal = normalizedDate;
                }
                // nếu vẫn chưa có ngày và giá trị cột/ngày sheet chỉ có ngày, cố ghép với tháng/năm từ context
                if (!dateVal) {
                    const rawCell = row[idxMap['ngày']];
                    const cellTrim = String(rawCell || '').trim();
                    const sheetTrim = String(sheetDate || '').trim();
                    // ngày chỉ gồm 1-2 chữ số trong cell hoặc sheet name
                    let dayOnly = null;
                    if (/^\d{1,2}$/.test(cellTrim)) dayOnly = pad(Number(cellTrim));
                    else if (/^\d{1,2}$/.test(sheetTrim)) dayOnly = pad(Number(sheetTrim));
                    if (dayOnly) {
                        const hasFullSheetDate = /^\d{4}-\d{2}-\d{2}$/.test(sheetDate || '');
                        if (rangeStart && !hasFullSheetDate && !importDefaultDate) {
                            dateVal = inferUniqueDayInRange(dayOnly, rangeStart, rangeEnd);
                        } else {
                            // xác định tháng/năm từ giá trị khả thi
                            let base = null;
                            if (hasFullSheetDate) base = sheetDate;
                            else if (importDefaultDate && /^\d{4}-\d{2}-\d{2}$/.test(importDefaultDate)) base = importDefaultDate;
                            else {
                                // try infer month/year from filename if possible (e.g. tasks_20260205.xlsx)
                                if (filename) {
                                    const m2 = filename.match(/(\d{4})(\d{2})/);
                                    if (m2) {
                                        base = `${m2[1]}-${m2[2]}-01`;
                                    }
                                }
                                if (!base) {
                                    const now = new Date();
                                    base = toYMDLocal(now);
                                }
                            }
                            const [yy, mm] = base.split('-');
                            dateVal = `${yy}-${mm}-${dayOnly}`;
                        }
                    }
                }
                if (!dateVal && importDefaultDate) dateVal = importDefaultDate;
                if (!dateVal && sheetDate) dateVal = sheetDate;
                if (!dateVal && importDefaultDate) dateVal = importDefaultDate;
                if (!dateVal) {
                    skipped++;
                    continue;
                }
                if (!isValidYmd(dateVal) ||
                    (rangeStart && (dateVal < rangeStart || dateVal > rangeEnd))) {
                    skipped++;
                    continue;
                }

                const task = {
                        content: '', description: '', requester: '', unit: '', assignee: '', startDate: '', endDate: '', result: '', direction: '', completion: '', status: '', note: '', taskDate: dateVal
                };
                if (idxMap['công việc'] !== undefined) task.content = String(row[idxMap['công việc']] || '').trim();
                if (idxMap['mô tả'] !== undefined) task.description = String(row[idxMap['mô tả']] || '').trim();
                if (idxMap['người yêu cầu'] !== undefined) task.requester = String(row[idxMap['người yêu cầu']] || '').trim();
                if (idxMap['đơn vị'] !== undefined) task.unit = String(row[idxMap['đơn vị']] || '').trim();
                if (idxMap['phụ trách'] !== undefined) task.assignee = String(row[idxMap['phụ trách']] || '').trim();
                if (idxMap['ngày bắt đầu'] !== undefined) task.startDate = normalizeDateString(row[idxMap['ngày bắt đầu']]);
                if (idxMap['ngày kết thúc'] !== undefined) task.endDate = normalizeDateString(row[idxMap['ngày kết thúc']]);
                if (idxMap['kết quả'] !== undefined) task.result = String(row[idxMap['kết quả']] || '').trim();
                if (idxMap['hướng xử lý'] !== undefined) task.direction = String(row[idxMap['hướng xử lý']] || '').trim();
                if (idxMap['trạng thái'] !== undefined) task.status = String(row[idxMap['trạng thái']] || '').trim();
                if (idxMap['% hoàn thành'] !== undefined) task.completion = String(row[idxMap['% hoàn thành']] || '').trim();
                if (idxMap['ghi chú'] !== undefined) task.note = String(row[idxMap['ghi chú']] || '').trim();

                // push to firebase
                const [y, m] = dateVal.split('-');
                const w = getWeekNumber(dateVal);
                await push(tasksRef(y, m, w, dateVal), task);
                total++;
            }
        }
        if (total > 0) {
            await recordTaskEdit('imported', { content: `${total} công việc` }, importDefaultDate || sheetDate || '', '', `Đã nhập ${total} công việc từ file`);
        }
        hideLoading();
        const skippedMessage = skipped ? `, bỏ qua ${skipped} dòng không có ngày hợp lệ/trong phạm vi` : '';
        await showCustomAlert(`✅ Đã nhập ${total} công việc từ file${skippedMessage}`);
    } catch (e) {
        hideLoading();
        console.error(e);
        await showCustomAlert(`❌ Lỗi khi nhập file: ${e && e.message ? e.message : String(e)}`);
    }
}

// Handler cho nút import
if (document.getElementById('importConfirmBtn')) {
    document.getElementById('importConfirmBtn').onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Chỉ admin mới có quyền nhập công việc'); return; }
        const fi = document.getElementById('importFile');
        if (!fi || !fi.files || fi.files.length === 0) { await showCustomAlert('Vui lòng chọn file .xlsx'); return; }
        const importTypeEl = document.getElementById('importType');
        const importType = importTypeEl ? importTypeEl.value : 'auto';

        // build importValue according to type
        let importValue = '';
        if (importType === 'week') {
            const sel = document.getElementById('importWeekSelect');
            if (!sel || !sel.value) { await showCustomAlert('Vui lòng chọn tuần để import!'); return; }
            importValue = sel.value; // format: YYYY|MM|weekN
        } else if (importType === 'month') {
            const mp = document.getElementById('importMonthPicker');
            if (!mp || !mp.value) { await showCustomAlert('Vui lòng chọn tháng để import!'); return; }
            importValue = mp.value; // format: YYYY-MM
        } else if (importType === 'range') {
            const s = document.getElementById('importRangeStart').value;
            const e = document.getElementById('importRangeEnd').value;
            if (!s || !e) { await showCustomAlert('Vui lòng chọn cả ngày bắt đầu và kết thúc cho import range!'); return; }
            if (s > e) { await showCustomAlert('Ngày bắt đầu phải trước hoặc bằng ngày kết thúc!'); return; }
            importValue = `${s}|${e}`; // START|END
        }

        const f = fi.files[0];
        const reader = new FileReader();
        reader.onload = async (ev) => {
            const ab = ev.target.result;
            await importWorkbookArrayBuffer(ab, f.name, importType, importValue);
        };
        reader.onerror = async () => {
            console.error('Không đọc được file import:', reader.error);
            await showCustomAlert('Không thể đọc file đã chọn. Vui lòng thử lại.');
        };
        reader.readAsArrayBuffer(f);
    };
}

// (Optional) Preview button - just shows a quick summary of sheets and rows
if (document.getElementById('importPreviewBtn')) {
    document.getElementById('importPreviewBtn').onclick = async () => {
        const fi = document.getElementById('importFile');
        if (!fi || !fi.files || fi.files.length === 0) { await showCustomAlert('Vui lòng chọn file .xlsx'); return; }
        const f = fi.files[0];
        const reader = new FileReader();
        reader.onload = async (ev) => {
            try {
                const ab = ev.target.result;
                const wb = XLSX.read(ab, { type: 'array' });
                let msg = '';
                wb.SheetNames.forEach(sn => {
                    const ws = wb.Sheets[sn];
                    const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
                    msg += `${sn}: ${Math.max(0, aoa.length - 1)} dòng` + '\n';
                });
                await showCustomAlert(msg.replace(/\n/g, '<br>'));
            } catch (e) {
                console.error('Không thể xem trước file import:', e);
                await showCustomAlert(`Không thể xem trước file này: ${e && e.message ? e.message : String(e)}`);
            }
        };
        reader.onerror = async () => {
            console.error('Không đọc được file xem trước:', reader.error);
            await showCustomAlert('Không thể đọc file đã chọn. Vui lòng thử lại.');
        };
        reader.readAsArrayBuffer(f);
    };
}

// Lấy danh sách cột được chọn bởi người dùng
function getSelectedColumns() {
    const nodes = document.querySelectorAll('#columnDropdown input[type=checkbox]');
    if (!nodes || nodes.length === 0) {
        // no UI present (moved to sidebar) -> default to all columns
        return ALL_EXPORT_COLUMNS.slice();
    }
    return Array.from(nodes).filter(n => n.checked).map(inp => inp.value);
}

// Xuất công việc của 1 ngày dựa trên DOM
async function exportTasksForDay() {
    const selectedCols = getSelectedColumns();
    if (selectedCols.length === 0) {
        await showCustomAlert('Vui lòng chọn ít nhất một cột để xuất.');
        return;
    }
    const rows = [];
    document.querySelectorAll('#taskTable tr').forEach(tr => {
        const cells = tr.querySelectorAll('td');
        if (!cells || cells.length < 4) return;
        const cellValue = cell => {
            if (!cell) return '';
            const select = cell.querySelector('select');
            return select ? select.value : cell.innerText.replace(/\r?\n/g, ' ').trim();
        };
        const rowValues = {
            'STT': cellValue(cells[1]),
            'Công việc': cellValue(cells[2]),
            'Mô tả': cellValue(cells[3]),
            'Người yêu cầu': cellValue(cells[4]),
            'Đơn vị': cellValue(cells[5]),
            'Phụ trách': cellValue(cells[6]),
            'Ngày bắt đầu': cellValue(cells[7]),
            'Ngày kết thúc': cellValue(cells[8]),
            'Kết quả': cellValue(cells[9]),
            'Hướng xử lý': cellValue(cells[10]),
            'Trạng thái': cellValue(cells[11]),
            '% Hoàn thành': cellValue(cells[12]),
            'Ghi chú': cellValue(cells[13])
        };
        rows.push(selectedCols.map(column => rowValues[column] || ''));
    });
    if (rows.length === 0) {
        await showCustomAlert('Không có công việc để xuất.');
        return;
    }
    // Thêm cột "Ngày" để có thể import lại
    const header = ['Ngày', ...selectedCols];
    const formattedDate = formatDisplayDate(selectedDate).replace(/-/g, '/');
    const newRows = rows.map(row => [formattedDate, ...row]);
    await writeDataToXLSX(header, newRows, { reportType: 'day', startDate: selectedDate });
}

// ===========================
// Các hàm lấy dữ liệu từ Firebase cho tuần/tháng/khoảng
async function fetchTasksForWeek(y, m, w) {
    const result = [];
    const snap = await get(tasksRef(y, m, w));
    if (snap.exists()) {
        snap.forEach(dateSnap => {
            const date = dateSnap.key;
            dateSnap.forEach(taskSnap => {
                const t = taskSnap.val();
                result.push({ date, task: t });
            });
        });
    }
    return result;
}

async function fetchTasksForMonth(y, m) {
    const result = [];
    const snap = await get(tasksRef(y, m));
    if (snap.exists()) {
        snap.forEach(weekSnap => {
            weekSnap.forEach(dateSnap => {
                const date = dateSnap.key;
                dateSnap.forEach(taskSnap => {
                    result.push({ date, task: taskSnap.val() });
                });
            });
        });
    }
    return result;
}

async function fetchTasksForRange(startDate, endDate) {
    const result = [];
    let cur = parseYMD(startDate);
    const end = parseYMD(endDate);
    while (cur <= end) {
        const ds = toYMDLocal(cur);
        const [yy, mm] = ds.split('-');
        const w = getWeekNumber(ds);
        const snap = await get(tasksRef(yy, mm, w, ds));
        if (snap.exists()) {
            snap.forEach(taskSnap => {
                result.push({ date: ds, task: taskSnap.val() });
            });
        }
        cur.setDate(cur.getDate() + 1);
    }
    return result;
}

async function exportTasksForCollection(taskList, includeDate, options) {
    const selectedCols = getSelectedColumns();
    if (selectedCols.length === 0) {
        await showCustomAlert('Vui lòng chọn ít nhất một cột để xuất.');
        return;
    }
    let header = [];
    if (selectedCols.includes('STT')) header.push('STT');
    if (includeDate) header.push('Ngày');
    header.push(...selectedCols.filter(c => c !== 'STT'));

    const rows = [];
    let idx = 1;
    for (const { date, task } of taskList) {
        const row = [];
        if (selectedCols.includes('STT')) row.push(idx++);
        if (includeDate) row.push(formatDisplayDate(date).replace(/-/g, '/'));
        for (const c of selectedCols) {
            if (c === 'STT') continue;
            const map = {
                'Công việc': task.content || '',
                'Mô tả': task.description || '',
                'Người yêu cầu': task.requester || '',
                'Đơn vị': task.unit || '',
                'Phụ trách': task.assignee || '',
                'Ngày bắt đầu': task.startDate || '',
                'Ngày kết thúc': task.endDate || '',
                'Kết quả': task.result || '',
                'Hướng xử lý': task.direction || '',
                'Trạng thái': task.status || '',
                '% Hoàn thành': task.completion || '',
                'Ghi chú': task.note || ''
            };
            row.push(map[c] || '');
        }
        rows.push(row);
    }
    if (rows.length === 0) {
        await showCustomAlert('Không có công việc để xuất.');
        return;
    }
    const taskWorkbook = await createTaskExportWorkbook(header, rows, options);
    const exportWorkbook = taskWorkbook.workbook;
    const actualMainSheetName = taskWorkbook.worksheet.name;
    if (options.reportType === 'week' || options.reportType === 'month') {
        const summarySheet = exportWorkbook.worksheets.find(worksheet =>
            normalizeEmployeeText(worksheet.name).replace(/[^a-z0-9]/g, '') === 'tonghop'
        );
        if (!summarySheet) {
            throw new Error('File mẫu xuất báo cáo cần có sheet Tổng hợp.');
        }

        const summaryRows = new Map();
        summarySheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
            const label = normalizeEmployeeText(String(row.getCell(1).text || '')).replace(/[^a-z0-9]/g, '');
            if (label) summaryRows.set(label, rowNumber);
        });
        const summaryDefinitions = [
            { label: 'Tổng số công việc', key: 'tongsocongviec', formula: 'total' },
            { label: 'Hoàn thành', key: 'hoanthanh', formula: 'status' },
            { label: 'Đang thực hiện', key: 'dangthuchien', formula: 'status' },
            { label: 'Chưa bắt đầu', key: 'chuabatdau', formula: 'status' },
            { label: 'Chậm tiến độ', key: 'chamtiendo', formula: 'status' }
        ];
        const quotedMainSheetName = `'${actualMainSheetName.replace(/'/g, "''")}'`;
        const contentColumn = getTaskExportColumnLetter(taskWorkbook.worksheet, 'content');
        const statusColumn = getTaskExportColumnLetter(taskWorkbook.worksheet, 'status');
        const lastDataRow = rows.length + 1;
        for (const definition of summaryDefinitions) {
            const summaryRowNumber = summaryRows.get(definition.key);
            if (summaryRowNumber === undefined) {
                throw new Error(`Sheet Tổng hợp trong file mẫu thiếu dòng "${definition.label}".`);
            }
            const formula = definition.formula === 'total'
                ? contentColumn ? `COUNTA(${quotedMainSheetName}!${contentColumn}2:${contentColumn}${lastDataRow})` : '0'
                : statusColumn ? `COUNTIF(${quotedMainSheetName}!${statusColumn}2:${statusColumn}${lastDataRow},A${summaryRowNumber})` : '0';
            const cell = summarySheet.getCell(summaryRowNumber, 2);
            cell.value = { formula };
            cell.alignment = { ...cell.alignment, wrapText: true, vertical: 'top' };
        }
    }

    const now = new Date();
    const filename = `tasks_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}.xlsx`;
    await downloadTaskWorkbook(exportWorkbook, filename);
}

function getTaskExportColumnLetter(worksheet, field) {
    const headerRow = worksheet.getRow(1);
    for (let column = 1; column <= headerRow.cellCount; column++) {
        if (resolveTaskTemplateField(headerRow.getCell(column).text) !== field) continue;
        let remainder = column;
        let letter = '';
        while (remainder > 0) {
            const digit = (remainder - 1) % 26;
            letter = String.fromCharCode(65 + digit) + letter;
            remainder = Math.floor((remainder - 1) / 26);
        }
        return letter;
    }
    return null;
}

// Hàm chính gọi theo loại
async function performExport(type) {
    showLoading();
    try {
        if (type === 'day') {
            await exportTasksForDay();
        } else if (type === 'week') {
            const sel = document.getElementById('exportWeekSelect');
            if (!sel || !sel.value) { await showCustomAlert('Vui lòng chọn tuần!'); return; }
            const [y, m, w] = sel.value.split('|');
            const tasks = await fetchTasksForWeek(y, m, w);
            await exportTasksForCollection(tasks, true, { reportType: 'week' });
        } else if (type === 'month') {
            const mp = document.getElementById('exportMonthPicker');
            if (!mp || !mp.value) { await showCustomAlert('Vui lòng chọn tháng!'); return; }
            const [y, m] = mp.value.split('-');
            const tasks = await fetchTasksForMonth(y, m);
            await exportTasksForCollection(tasks, true, { reportType: 'month' });
        } else if (type === 'range') {
            const s = document.getElementById('exportRangeStart').value;
            const e = document.getElementById('exportRangeEnd').value;
            if (!s || !e) { await showCustomAlert('Vui lòng chọn cả ngày bắt đầu và kết thúc!'); return; }
            if (s > e) { await showCustomAlert('Ngày bắt đầu phải <= ngày kết thúc'); return; }
            const tasks = await fetchTasksForRange(s, e);
            await exportTasksForCollection(tasks, true, { reportType: 'range', startDate: s, endDate: e });
        }
    } catch (e) {
        console.error('Lỗi khi xuất công việc:', e);
        await showCustomAlert(`❌ Không thể xuất công việc: ${e && e.message ? e.message : String(e)}`);
    } finally {
        hideLoading();
    }
}

// Chuyển chuỗi YYYY-MM-DD sang Date object (sử dụng giờ địa phương)
function parseYMD(ds) {
    const [yy, mm, dd] = ds.split("-").map(s => parseInt(s, 10));
    return new Date(yy, mm - 1, dd);
}

// Chuyển Date object về chuỗi YYYY-MM-DD theo timezone local
function toYMDLocal(date) {
    if (!(date instanceof Date)) return null;
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// ===== HÀM TÍNH TUẦN =====
// Lấy số tuần (week1, week2, week3, ...) của một ngày
// Ví dụ: ngày 3-8-2024 (là thứ 6) nằm ở week2 của tháng
// - week1 = các ngày từ 1 đến trước thứ 2 đầu tiên của tháng (tuần lẻ)
// - week2+ = bắt đầu từ thứ 2, mỗi lô 7 ngày (thứ 2-chủ nhật)
function getWeekNumber(ds) {
    const dt = (typeof ds === 'string') ? parseYMD(ds) : new Date(ds);
    const year = dt.getFullYear();
    const month = dt.getMonth() + 1; // 1-based
    const firstDay = new Date(year, month - 1, 1);
    const firstDayWeekday = firstDay.getDay(); // 0=Chủ nhật..6=Thứ 7
    const firstMondayDate = ((8 - firstDayWeekday) % 7) + 1; // Thứ 2 đầu tiên

    // Nếu ngày nằm trước thứ 2 đầu tiên của tháng, là week1 (tuần lẻ của tháng)
    if (dt.getDate() < firstMondayDate) return "week1";

    // Từ thứ 2 đầu tiên trở đi, chia thành week2, week3, ...
    // Công thức: (số ngày từ thứ 2 đầu) / 7 + 2 = số tuần
    const weekNum = Math.floor((dt.getDate() - firstMondayDate) / 7) + 2;
    return "week" + weekNum;
}

// Lấy ngày bắt đầu (thứ 2) và ngày kết thúc (Chủ nhật) của một tuần
function getWeekStartEnd(year, month, weekNum) {
    const firstDay = new Date(year, month - 1, 1);
    const firstDayWeekday = firstDay.getDay(); // 0=Chủ nhật..6=Thứ 7
    const firstMondayDate = ((8 - firstDayWeekday) % 7) + 1; // Thứ 2 đầu tiên

    // Week1 = từ ngày 1 đến trước thứ 2 đầu tiên
    if (weekNum === 1) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month - 1, Math.max(firstMondayDate - 1, 1));
        const sd = toYMDLocal(startDate);
        const ed = toYMDLocal(endDate);
        return {
            startDate: sd,
            endDate: ed,
            startStr: formatDisplayDate(sd),
            endStr: formatDisplayDate(ed)
        };
    }

    // Week2+ = bắt đầu từ thứ 2, kéo dài 7 ngày
    const startDay = firstMondayDate + (weekNum - 2) * 7;
    const startDate = new Date(year, month - 1, startDay);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);
    const sd2 = toYMDLocal(startDate);
    const ed2 = toYMDLocal(endDate);
    return {
        startDate: sd2,
        endDate: ed2,
        startStr: formatDisplayDate(sd2),
        endStr: formatDisplayDate(ed2)
    };
}

// Populate dropdown chọn tuần với các tuần của tháng
function populateWeekSelect(dateStr) {
    const d = dateStr || selectedDate || (() => {
        const t = new Date();
        return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
    })();

    if (!weekSelect) return;

    const [y, m] = d.split("-");
    const year = parseInt(y, 10);
    const monthIndex = parseInt(m, 10) - 1;

    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const weeks = {};

    for (let i = 1; i <= daysInMonth; i++) {
        const ds = `${year}-${pad(monthIndex + 1)}-${pad(i)}`;
        const w = getWeekNumber(ds);
        if (!weeks[w]) {
            weeks[w] = { first: ds, last: ds };
        } else {
            weeks[w].last = ds;
        }
    }

    weekSelect.innerHTML = "";
    Object.keys(weeks).forEach(wk => {
        const opt = document.createElement('option');
        opt.value = `${year}|${pad(monthIndex + 1)}|${wk}`;
        // Chuyển "week1", "week2" thành "Tuần 1", "Tuần 2"
        const weekNum = parseInt(wk.replace("week", ""));
        opt.textContent = `Tuần ${weekNum} - ${pad(monthIndex + 1)}/${year} (${formatDisplayDate(weeks[wk].first)} - ${formatDisplayDate(weeks[wk].last)})`;
        weekSelect.appendChild(opt);
    });

    // Tự động chọn tuần của ngày được truyền vào
    try {
        const currentWeek = getWeekNumber(d);
        const want = `${year}|${pad(monthIndex + 1)}|${currentWeek}`;
        const found = Array.from(weekSelect.options).find(o => o.value === want);
        if (found) found.selected = true;
    } catch (e) { }
}

// ========== MODAL TÙY CHỈNH ==========
// Ẩn modal xác nhận/thông báo và khôi phục trạng thái ban đầu
function hideCustomAlert() {
    if (!customAlertModal) return;
    customAlertModal.style.display = 'none';
    customAlertOk.onclick = null;
    customAlertCancel.onclick = null;
}

// Hiển thị modal thông báo (chỉ có nút OK, người dùng chỉ xem thôi)
function showCustomAlert(html) {
    // mỗi lần hiển thị thông báo, đảm bảo overlay loading đã được ẩn
    hideLoading();
    return new Promise(resolve => {
        if (!customAlertModal) { alert(html); resolve(); return; } // Fallback nếu không có modal
        customAlertBody.innerHTML = html;
        customAlertCancel.style.display = 'none'; // Ẩn nút Hủy
        customAlertOk.innerText = 'OK';
        customAlertOk.onclick = () => { hideCustomAlert(); resolve(); };
        customAlertModal.style.display = 'flex';
    });
}

// Hiển thị modal xác nhận (có nút OK và Hủy, người dùng phải xác nhận)
function showCustomConfirm(html) {
    // thông báo và xác nhận nên luôn hủy chỉ báo loading nếu đang tồn tại
    hideLoading();
    return new Promise(resolve => {
        if (!customAlertModal) { resolve(confirm(html)); return; } // Fallback
        customAlertBody.innerHTML = html.replace(/\n/g, '<br>'); // Chuyển dòng thành HTML break
        customAlertCancel.style.display = 'inline-block'; // Hiển thị nút Hủy
        customAlertOk.innerText = 'OK';
        customAlertOk.onclick = () => { hideCustomAlert(); resolve(true); }; // Nút OK = true
        customAlertCancel.onclick = () => { hideCustomAlert(); resolve(false); }; // Nút Hủy = false
        customAlertModal.style.display = 'flex';
    });
}

// Hiển thị vòng xoay loading khi xử lý dữ liệu từ database
function showLoading(message = '') {
    if (loadingMessage) loadingMessage.textContent = message;
    if (loadingIndicator) loadingIndicator.classList.add('active');
}

// Ẩn vòng xoay loading
function hideLoading() {
    if (loadingIndicator) loadingIndicator.classList.remove('active');
    if (loadingMessage) loadingMessage.textContent = '';
}

// Chuyển chuỗi YYYY-MM-DD sang định dạng DD-MM-YYYY để hiển thị cho người dùng dễ đọc
function formatDisplayDate(ds) {
    if (!ds) return ds;
    const parts = ds.split("-");
    if (parts.length !== 3) return ds;
    const [y, m, d] = parts;
    return `${d}-${m}-${y}`;
}

function playTetLaunch() {
    if (!reminderAudioContext) {
        unlockReminderAudio();
    }
    if (!reminderAudioContext) return;
    if (reminderAudioContext.state === 'suspended') {
        reminderAudioContext.resume()
            .then(() => playTetLaunch())
            .catch(error => console.error('Không thể phát âm thanh phóng pháo hoa:', error));
        return;
    }

    const now = reminderAudioContext.currentTime;
    const duration = 0.75;
    const noiseBuffer = reminderAudioContext.createBuffer(
        1,
        reminderAudioContext.sampleRate * duration,
        reminderAudioContext.sampleRate
    );
    const noise = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noise.length; i++) {
        const progress = i / noise.length;
        const fade = Math.sin(Math.PI * progress);
        noise[i] = (Math.random() * 2 - 1) * fade;
    }

    const source = reminderAudioContext.createBufferSource();
    const filter = reminderAudioContext.createBiquadFilter();
    const volume = reminderAudioContext.createGain();
    source.buffer = noiseBuffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1800, now + duration);
    filter.Q.value = 0.9;
    volume.gain.setValueAtTime(0.0001, now);
    volume.gain.exponentialRampToValueAtTime(0.16, now + 0.12);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter);
    filter.connect(volume);
    volume.connect(reminderAudioContext.destination);
    source.start(now);
    source.stop(now + duration);

    const whistle = reminderAudioContext.createOscillator();
    const whistleVolume = reminderAudioContext.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(280, now);
    whistle.frequency.exponentialRampToValueAtTime(1250, now + duration);
    whistleVolume.gain.setValueAtTime(0.0001, now);
    whistleVolume.gain.exponentialRampToValueAtTime(0.09, now + 0.08);
    whistleVolume.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    whistle.connect(whistleVolume);
    whistleVolume.connect(reminderAudioContext.destination);
    whistle.start(now);
    whistle.stop(now + duration);
}

function setTetFireworks(active) {
    const layer = document.getElementById('tetFireworks');
    if (!layer) return;
    if (tetFireworksTimer) {
        clearInterval(tetFireworksTimer);
        tetFireworksTimer = null;
    }
    layer.replaceChildren();
    layer.classList.toggle('active', Boolean(active));
    if (!active) return;

    unlockReminderAudio();

    const colors = ['#df171f', '#ffd700', '#ff7043', '#fff176', '#ff1744'];
    const burst = () => {
        for (let i = 0; i < 28; i++) {
            const spark = document.createElement('span');
            spark.className = 'tet-spark';
            spark.style.setProperty('--x', `${20 + Math.random() * 60}%`);
            spark.style.setProperty('--y', `${12 + Math.random() * 48}%`);
            spark.style.setProperty('--dx', `${(Math.random() - 0.5) * 240}px`);
            spark.style.setProperty('--dy', `${(Math.random() - 0.5) * 240}px`);
            spark.style.setProperty('--color', colors[i % colors.length]);
            spark.style.animationDelay = `${Math.random() * 0.35}s`;
            layer.appendChild(spark);
        }
        playTetLaunch();
    };
    burst();
    tetFireworksTimer = setInterval(() => {
        if (!layer.classList.contains('active')) return;
        layer.replaceChildren();
        burst();
    }, 2200);
}

// Xử lý khi người dùng chọn một ngày trên lịch
function selectDate(ds, el) {
    // Kiểm tra quyền: Thành viên chỉ được xem công việc hôm nay
    if (!checkMemberAccess(ds)) return;

    // Bỏ class "selected-day" từ tất cả các ngày
    document.querySelectorAll(".day").forEach(d => d.classList.remove("selected-day"));
    // Thêm class "selected-day" vào ngày được chọn (để highlight)
    el.classList.add("selected-day");

    selectedDate = ds; // Lưu ngày được chọn

    // Cập nhật tiêu đề và hiển thị thông báo nếu ngày đặc biệt
    const [selectedYear, selectedMonth, selectedDay] = ds.split('-').map(Number);
    const isLunarTetDate = isLunarTetPeriod(selectedDay, selectedMonth, selectedYear);
    setTetFireworks(isTetDay(ds) || isLunarTetDate);
    if (isTetDay(ds) || isLunarTetDate) {
        selectedDateTitle.innerHTML = `<span style="color: #df171f; font-weight: bold;">🧧 ${formatDisplayDate(ds)} - NGÀY TẾT (TẾT)</span>`;
    } else if (isNlDay(ds)) {
        // NL có độ ưu tiên hiển thị cao hơn NB nếu trùng
        selectedDateTitle.innerHTML = `<span style="color: #4e73df; font-weight: bold;">🎉 ${formatDisplayDate(ds)} - NGÀY NGHỈ LỄ (NL)</span>`;
    } else if (isNbDay(ds)) {
        selectedDateTitle.innerHTML = `<span style="color: #ff6b6b; font-weight: bold;">🏷️ ${formatDisplayDate(ds)} - NGÀY NGHỈ BÙ (NB)</span>`;
    } else if (isTlDay(ds)) {
        selectedDateTitle.innerHTML = `<span style="color: #7c3aed; font-weight: bold;">🟣 ${formatDisplayDate(ds)} - NGÀY TRỰC LỄ (TL)</span>`;
    } else {
        selectedDateTitle.innerText = "Công việc ngày " + formatDisplayDate(ds);
    }

    loadTasks(ds); // Tải công việc của ngày này
    // Cập nhật dropdown tuần để đồng bộ với tháng của ngày được chọn
    try { populateWeekSelect(ds); } catch (e) { }
}

// Xử lý khi người dùng chọn một tuần từ dropdown
if (weekSelect) {
    weekSelect.onchange = async () => {
        if (weekSelect.value) {
            const [y, m, w] = weekSelect.value.split("|");
            loadTasksForWeek(y, m, w); // Tải công việc của tuần đó
            updateExportWeekOptions(weekSelect); // đồng bộ với phần export
        }
    };
}

// ========== PHÂN LOẠI MÀU CHO MỨC ĐỘ VÀ TRẠNG THÁI ==========
/**
 * Trả về class CSS tương ứng với mức độ ưu tiên để quy định màu sắc
 * @param {string} v - Mức độ ưu tiên ("Thấp", "Trung bình", "Cao")
 * @returns {string} Class CSS ("priority-low", "priority-medium", "priority-high")
 */
const priorityClass = v =>
    v === "Thấp" ? "priority-low" : // Màu xanh lá cho ưu tiên thấp
        v === "Trung bình" ? "priority-medium" : // Màu vàng cho ưu tiên trung bình
            "priority-high"; // Màu đỏ cho ưu tiên cao

/**
 * Trả về class CSS tương ứng với trạng thái công việc để quy định màu sắc
 * @param {string} v - Trạng thái công việc ("Chưa bắt đầu", "Đang thực hiện", "Hoàn thành", "Chậm tiến độ")
 * @returns {string} Class CSS ("status-pending", "status-doing", "status-done", "status-delayed")
 */
const statusClass = v =>
    v === "Chưa bắt đầu" || v === "Chưa xử lý" ? "status-pending" : // Màu xám / xanh dương (chưa bắt đầu)
        v === "Đang thực hiện" || v === "Đang xử lý" ? "status-doing" : // Màu cam (đang thực hiện)
            v === "Chậm tiến độ" ? "status-delayed" : // Màu đỏ (chậm tiến độ)
                "status-done"; // Màu xanh (hoàn thành)

/**
 * Tạo dropdown select với các tùy chọn và áp dụng class CSS năng động
 * Khi người dùng thay đổi giá trị, màu sắc tự động cập nhật theo giá trị mới
 * @param {array} options - Danh sách các tùy chọn để hiển thị
 * @param {string} value - Giá trị được chọn ban đầu
 * @param {function} getClass - Hàm để lấy class CSS dựa trên giá trị
 * @param {function} callback - Hàm gọi khi người dùng thay đổi giá trị
 * @returns {HTMLElement} Phần tử select đã được cấu hình
 */
function createColorSelect(options, value, getClass, callback) {
    const select = document.createElement("select");

    // Thêm các option vào dropdown
    options.forEach(opt => {
        const o = document.createElement("option");
        o.value = o.textContent = opt;
        if (opt === value) o.selected = true; // Chọn giá trị hiện tại
        select.appendChild(o);
    });

    // Áp dụng class CSS ban đầu dựa trên giá trị hiện tại
    select.className = getClass(value);

    // Lắng nghe sự kiện thay đổi giá trị
    select.onchange = () => {
        select.className = getClass(select.value); // Cập nhật màu sắc CSS (priority/status color)
        callback(select.value); // Gọi callback để lưu giá trị vào database
    };

    return select;
}

/* ========== TẢI VÀ HIỂN THỊ CÔNG VIỆC ========== */
/**
 * Tải và hiển thị tất cả công việc của một ngày cụ thể
 * Nếu ngày là NB nhưng có công việc, hiển thị công việc thay vì che bảng
 * @param {string} ds - Ngày dưới dạng string (YYYY-MM-DD)
 */
function loadTasks(ds) {
    const requestId = ++taskSearchRequestId;
    if (taskDayUnsubscribe) {
        taskDayUnsubscribe();
        taskDayUnsubscribe = null;
    }
    // Kiểm tra nếu ngày là NL/NB: TL vẫn hoạt động như ngày thường
    const addBtn = document.getElementById('openAddModal');
    const expBtn = document.getElementById('exportBtn');
    const deleteDropdown = document.getElementById('deleteSelect');
    const [taskYear, taskMonth, taskDay] = ds.split('-').map(Number);
    const isTetTaskDay = isTetDay(ds) || isLunarTetPeriod(taskDay, taskMonth, taskYear);
    if (isTetTaskDay) {
        taskTableContainer.style.display = 'none';
        taskTable.innerHTML = `<tr><td colspan="100" style="text-align: center; padding: 22px; background: #fff1f1; border: 2px solid #df171f;"><strong style="font-size: 18px; color: #b50009;">🧧 Hôm nay là Ngày Tết - không có công việc</strong></td></tr>`;
        if (addBtn) addBtn.style.display = 'none';
        if (expBtn) expBtn.style.display = 'none';
        if (selectAllControl) selectAllControl.style.display = 'none';
        selectAllCheckbox.checked = false;
        if (deleteDropdown) deleteDropdown.style.display = 'none';
        syncMobileDeleteActionVisibility();
        if (searchFilterSection) searchFilterSection.style.display = 'none';
        setTetFireworks(true);
        return;
    } else if (isNlDay(ds)) {
        taskTableContainer.style.display = 'none';
        taskTable.innerHTML = `<tr><td colspan="100" style="text-align: center; padding: 20px; background: #dceeff; border: 2px solid #6f42c1;"><strong style="font-size: 18px; color: #2e59d9;">🎉 Hôm nay là ngày Nghỉ Lễ (NL)</strong></td></tr>`;
        if (addBtn) addBtn.style.display = 'none';
        if (expBtn) expBtn.style.display = 'none';
        if (selectAllControl) selectAllControl.style.display = 'none';
        selectAllCheckbox.checked = false;
        if (deleteDropdown) deleteDropdown.style.display = 'none';
        syncMobileDeleteActionVisibility();
        if (searchFilterSection) searchFilterSection.style.display = 'none';
        return;
    } else {
        taskTableContainer.style.display = '';
        if (selectAllControl) selectAllControl.style.display = '';
        const isReadOnlyRole = !isAdmin();
        syncMenuToggleVisibility();
        if (searchFilterSection) {
            searchFilterSection.style.display = '';
            searchFilterSection.classList.remove('task-toolbar-empty-day');
            searchFilterSection.parentElement.classList.remove('task-day-header-empty');
        }
        if (addBtn) addBtn.style.display = isReadOnlyRole ? 'none' : 'inline-block';
        if (expBtn) expBtn.style.display = 'inline-block';
        if (deleteDropdown) deleteDropdown.style.display = isReadOnlyRole ? 'none' : 'inline-block';
        syncMobileDeleteActionVisibility();
    }

    const [y, m] = ds.split("-");
    const w = getWeekNumber(ds);
    const r = tasksRef(y, m, w, ds);

    // Lắng nghe thay đổi dữ liệu từ Firebase Realtime Database
    taskDayUnsubscribe = onValue(r, snap => {
        if (requestId !== taskSearchRequestId) return;
        taskTable.innerHTML = ""; // Xóa bảng cũ
        const hasTasks = snap.exists();
        const isEmptyNbDay = isNbDay(ds) && !hasTasks;
        taskTableContainer.style.display = hasTasks || isEmptyNbDay ? '' : 'none';
        if (isEmptyNbDay) {
            taskTable.innerHTML = `<tr><td colspan="100" style="text-align: center; padding: 20px; background: #fff3cd; border: 2px solid #ffc107;"><strong style="font-size: 18px; color: #856404;">🏷️ Hôm nay là ngày Nghỉ Bù (NB)</strong></td></tr>`;
        }
        const addBtn = document.getElementById('openAddModal');
        const expBtn = document.getElementById('exportBtn');
        const deleteDropdown = document.getElementById('deleteSelect');
        if (addBtn) addBtn.style.display = isEmptyNbDay ? 'none' : (isAdmin() ? 'inline-block' : 'none');
        if (expBtn) expBtn.style.display = isEmptyNbDay ? 'none' : 'inline-block';
        if (selectAllControl) selectAllControl.style.display = isEmptyNbDay ? 'none' : '';
        selectAllCheckbox.checked = false;
        if (deleteDropdown) deleteDropdown.style.display = isEmptyNbDay || !isAdmin() ? 'none' : 'inline-block';
        syncMobileDeleteActionVisibility();
        if (searchFilterSection) {
            searchFilterSection.classList.toggle('task-toolbar-empty-day', !hasTasks);
            searchFilterSection.parentElement.classList.toggle('task-day-header-empty', !hasTasks);
            searchFilterSection.style.display = isEmptyNbDay || (!hasTasks && !isAdmin()) ? 'none' : '';
        }
        let i = 1;
        const dayTasks = [];
        snap.forEach(child => {
            dayTasks.push({ key: child.key, task: child.val(), originalIndex: dayTasks.length });
        });
        dayTasks.sort((left, right) => {
            const leftOrder = Number(left.task?.sortOrder);
            const rightOrder = Number(right.task?.sortOrder);
            const leftHasOrder = left.task?.sortOrder !== undefined && left.task?.sortOrder !== null && Number.isFinite(leftOrder);
            const rightHasOrder = right.task?.sortOrder !== undefined && right.task?.sortOrder !== null && Number.isFinite(rightOrder);
            if (leftHasOrder && rightHasOrder) return leftOrder - rightOrder || left.originalIndex - right.originalIndex;
            if (leftHasOrder !== rightHasOrder) return leftHasOrder ? -1 : 1;
            return left.originalIndex - right.originalIndex;
        });

        // Lặp qua từng công việc trong ngày
        dayTasks.forEach(({ task: t, key: k }, taskIndex) => {
            const row = document.createElement("tr");

            // (bỏ qua logs debug)

            // Tạo hàng bảng với thông tin công việc
            row.innerHTML = `
                <td><input type="checkbox" class="task-checkbox" data-key="${k}" data-year="${y}" data-month="${m}" data-week="${w}" data-date="${ds}"></td>
                <td>${i++}</td>
                <td><span class="task-name">${t.content}</span>${getTaskCategoryPriorityMarkup(t)}${getTaskReminderMarkup(t)}</td>
                <td>${t.description || ''}</td>
                <td>${t.requester || ''}</td>
                <td>${t.unit || ''}</td>
                <td>${t.assignee || ''}</td>
                <td>${t.startDate ? formatDisplayDate(t.startDate) : ''}</td>
                <td>${t.endDate ? formatDisplayDate(t.endDate) : ''}</td>
                <td>${t.result || ''}</td>
                <td>${t.direction || ''}</td>
                <td></td>
                <td>${t.completion || ''}</td>
                <td>${t.note ? t.note.replace(/\./g, '.<br>') : ''}</td>
                <td>
                    <div class="task-actions">
                        ${isAdmin() ? `
                            <button class="btn-move-up icon-action" aria-label="Chuyển công việc lên một vị trí" title="Chuyển lên" ${taskIndex === 0 ? 'disabled' : ''}></button>
                            <button class="btn-move-down icon-action" aria-label="Chuyển công việc xuống một vị trí" title="Chuyển xuống" ${taskIndex === dayTasks.length - 1 ? 'disabled' : ''}></button>
                        ` : ''}
                        <button class="btn-duplicate icon-action" aria-label="Nhân bản"></button>
                        <button class="btn-edit icon-action" aria-label="Sửa"></button>
                        <button class="btn-delete icon-action" aria-label="Xóa"></button>
                    </div>
                </td>
            `;

            // Tạo dropdown chọn trạng thái công việc với màu sắc
            const stSelect = createColorSelect(
                ["Chưa bắt đầu", "Đang thực hiện", "Hoàn thành", "Chậm tiến độ"],
                t.status,
                statusClass,
                async v => {
                    try {
                        await update(tasksRef(y, m, w, ds, k), { status: v });
                        await recordTaskEdit('status_changed', { ...t, status: v }, ds, k, `${t.status || 'Chưa xác định'} → ${v}`);
                    } catch (error) {
                        console.error('Không thể cập nhật trạng thái công việc:', error);
                    }
                }
            );

            // Vô hiệu hóa select cho member (họ không được phép sửa)
            if (!isAdmin()) {
                stSelect.disabled = true;
            }

            // Thêm dropdown vào cột trạng thái
            row.children[11].appendChild(stSelect);

            const moveUpButton = row.querySelector('.btn-move-up');
            const moveDownButton = row.querySelector('.btn-move-down');
            if (moveUpButton) moveUpButton.onclick = () => moveTaskWithinDay(dayTasks, taskIndex, -1, ds);
            if (moveDownButton) moveDownButton.onclick = () => moveTaskWithinDay(dayTasks, taskIndex, 1, ds);

            // Nút nhân bản công việc
            row.querySelector(".btn-duplicate").onclick = async () => {
                if (!isAdmin()) {
                    await showCustomAlert('Bạn không có quyền nhân bản công việc');
                    return;
                }

                const confirmDup = await showCustomConfirm("Bạn có muốn nhân bản công việc này không?");
                if (!confirmDup) return;

                // Sao chép thông tin công việc cần thiết
                const newTask = {
                    content: t.content,
                    description: t.description || '',
                    requester: t.requester || '',
                    unit: t.unit || '',
                    assignee: t.assignee || '',
                    startDate: t.startDate || '',
                    endDate: t.endDate || '',
                    result: t.result || '',
                    direction: t.direction || '',
                    completion: t.completion || '',
                    status: t.status || '',
                    note: t.note || '',
                    category: t.category || '',
                    priority: t.priority || '',
                    reminderAt: t.reminderAt || '',
                    reminderLead: Number(t.reminderLead || 0),
                    reminderRepeat: t.reminderRepeat || 'none',
                    reminderEnabled: Boolean(t.reminderEnabled),
                    taskDate: t.taskDate || ds
                };
                showLoading();
                try {
                    const newTaskRef = await push(tasksRef(y, m, w, ds), newTask);
                    await recordTaskEdit('duplicated', newTask, ds, newTaskRef.key, buildTaskSummaryDetails(newTask, 'Nhân bản từ công việc hiện có'));
                    await showCustomAlert("🔁 Đã nhân bản công việc!");
                } catch (e) {
                    console.error(e);
                    await showCustomAlert("❌ Lỗi khi nhân bản");
                } finally {
                    hideLoading();
                }
            };

            // Nút xóa công việc
            row.querySelector(".btn-delete").onclick = async () => {
                if (!isAdmin()) {
                    await showCustomAlert('Bạn không có quyền xóa công việc');
                    return;
                }

                const confirmDelete = await showCustomConfirm("Bạn có chắc muốn xóa công việc này không?");

                if (!confirmDelete) return;
                showLoading();

                try {
                    await remove(tasksRef(y, m, w, ds, k));
                    await recordTaskEdit('deleted', t, ds, k, buildTaskSummaryDetails(t, 'Đã xóa công việc'));
                    hideLoading();
                    // đợi trình duyệt vẽ lại để spinner biến mất trước khi thông báo
                    await new Promise(r => requestAnimationFrame(r));
                    await showCustomAlert("✅ Xóa công việc thành công!");
                } catch (error) {
                    hideLoading();
                    await new Promise(r => requestAnimationFrame(r));
                    await showCustomAlert("❌ Có lỗi xảy ra khi xóa!");
                    console.error(error);
                }
            };

            // Nút sửa công việc
            row.querySelector(".btn-edit").onclick = async () => {
                if (!isAdmin()) {
                    await showCustomAlert('Bạn không có quyền chỉnh sửa công việc');
                    return;
                }
                openModal("Chỉnh sửa công việc", k, t);
            };

            appendTaskMobileCard(row);
            taskTable.appendChild(row);
        });
    });
}

async function moveTaskWithinDay(entries, fromIndex, direction, dateStr) {
    if (!isAdmin()) {
        await showCustomAlert('Bạn không có quyền sắp xếp công việc.');
        return;
    }

    const toIndex = fromIndex + direction;
    if (toIndex < 0 || toIndex >= entries.length) return;

    const reordered = entries.slice();
    const [movedTask] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, movedTask);
    const updates = {};
    reordered.forEach((entry, index) => {
        updates[`${entry.key}/sortOrder`] = index;
    });

    const [year, month] = dateStr.split('-');
    const buttons = Array.from(taskTable.querySelectorAll('.btn-move-up, .btn-move-down'));
    buttons.forEach(button => { button.disabled = true; });
    try {
        await update(tasksRef(year, month, getWeekNumber(dateStr), dateStr), updates);
        await recordTaskEdit('reordered', movedTask.task, dateStr, movedTask.key, `Vị trí ${fromIndex + 1} → ${toIndex + 1}`);
    } catch (error) {
        console.error('Không thể thay đổi thứ tự công việc:', error);
        await showCustomAlert(`Không thể thay đổi thứ tự công việc: ${error.message || 'Lỗi không xác định'}`);
        buttons.forEach(button => {
            if (button.isConnected) button.disabled = false;
        });
    }
}

// ========== MODAL THÊM/SỎA CÔNG VIệC ========== 
// Mở modal để thêm công việc mới hoặc sửa công việc có sẵn
function openModal(title, id = "", t = {}) {
    modalTitle.innerText = title; // Đậu Để modal: "Thêm công việc" hoặc "Chỉnh sửa công việc"
    taskIdField.value = id; // Nếu có ID, tức là sửa; nếu trống là thêm mới
    editingTaskOriginalData = id ? { ...t } : null;
    const sourceDate = t.date || selectedDate;
    editingTaskLocation = id && sourceDate
        ? {
            date: sourceDate,
            year: String(t.year || sourceDate.slice(0, 4)),
            month: String(t.month || sourceDate.slice(5, 7)).padStart(2, '0'),
            week: String(t.week || getWeekNumber(sourceDate))
        }
        : null;

    // Đặt giá trị đặn các input field nếu đang sửa
    contentInput.value = t.content || "";
    descriptionInput.value = t.description || "";
    requesterInput.value = t.requester || "";
    unitInput.value = t.unit || "";
    assigneeInput.value = t.assignee || "";
    const today = new Date().toISOString().slice(0, 10);
    const defaultDate = selectedDate || today;
    startDateInput.value = t.startDate || defaultDate;
    endDateInput.value = t.endDate || t.startDate || defaultDate;
    resultInput.value = t.result || "";
    directionInput.value = t.direction || "";
    statusInput.value = t.status || "Chưa bắt đầu";
    completionInput.value = t.completion ? String(t.completion).replace('%', '') : "";
    noteInput.value = t.note || "";
    if (taskCategoryInput) taskCategoryInput.value = t.category || "";
    if (taskPriorityInput) taskPriorityInput.value = t.priority || "";
    if (reminderAtInput) reminderAtInput.value = t.reminderAt || "";
    if (reminderLeadInput) reminderLeadInput.value = String(t.reminderLead ?? 0);
    if (reminderRepeatInput) reminderRepeatInput.value = t.reminderRepeat || "none";
    if (reminderEnabledInput) reminderEnabledInput.checked = Boolean(t.reminderEnabled);
    originalTaskRequesterValue = requesterInput.value.trim();
    selectedTaskRequesterUnit = unitInput.value.trim();
    requesterInput.disabled = !selectedTaskRequesterUnit;
    requesterInput.placeholder = selectedTaskRequesterUnit
        ? "Tìm và chọn người yêu cầu"
        : "Chọn đơn vị trước";
    requesterInput.setAttribute('aria-disabled', String(requesterInput.disabled));
    syncReminderInputs();

    modal.style.display = "flex"; // Hiển thị modal
}

function navigateToTaskDate(dateStr) {
    const [year, month] = dateStr.split('-').map(Number);
    if (currentDate.getFullYear() !== year || currentDate.getMonth() !== month - 1) {
        currentDate = new Date(year, month - 1, 1);
        renderCalendar();
    }

    if (searchInput) searchInput.value = '';
    if (searchPeriod) {
        searchPeriod.value = 'all';
        searchPeriod.dispatchEvent(new Event('change'));
    }
    currentSearch = { search: '', period: 'all', date: null, month: null, year: null };
    updateClearSearchButton();

    const dayElement = Array.from(calendarDiv.querySelectorAll('.day'))
        .find(element => element.dataset.date === dateStr);
    if (dayElement) selectDate(dateStr, dayElement);
}

// Đảm bảo nút X (close) của modal thêm/sửa công việc luôn hoạt động
document.addEventListener('DOMContentLoaded', function () {
    const taskModal = document.getElementById('taskModal');
    if (taskModal) {
        const closeBtn = taskModal.querySelector('.close');
        if (closeBtn) {
            closeBtn.onclick = function (e) {
                e.preventDefault();
                closeEmployeeAutocomplete();
                taskModal.style.display = 'none';
            };
        }
    }

    // Nếu người dùng chọn Ngày bắt đầu, auto đồng bộ Ngày kết thúc cùng giá trị
    if (startDateInput && endDateInput) {
        startDateInput.addEventListener('change', () => {
            if (startDateInput.value) {
                endDateInput.value = startDateInput.value;
            }
        });
    }

    if (requesterInput) {
        setupEmployeeAutocomplete(requesterInput, 'requester');
    }
    if (unitInput) {
        setupEmployeeAutocomplete(unitInput, 'unit');
        unitInput.addEventListener('input', () => {
            if (unitInput.value === selectedTaskRequesterUnit) return;
            selectedTaskRequesterUnit = '';
            requesterInput.value = '';
            requesterInput.disabled = true;
            requesterInput.placeholder = "Chọn đơn vị trước";
            requesterInput.setAttribute('aria-disabled', 'true');
        });
        unitInput.addEventListener('blur', () => {
            const enteredUnit = unitInput.value.trim();
            if (!enteredUnit) return;
            selectedTaskRequesterUnit = enteredUnit;
            requesterInput.disabled = false;
            requesterInput.placeholder = 'Tìm và chọn người yêu cầu';
            requesterInput.setAttribute('aria-disabled', 'false');
        });
    }
    if (assigneeInput) {
        setupEmployeeAutocomplete(assigneeInput, 'assignee');
    }
    if (scheduleUnitInput) {
        setupEmployeeAutocomplete(scheduleUnitInput, 'scheduleUnit');
    }
    if (scheduleAssigneeInput) {
        setupEmployeeAutocomplete(scheduleAssigneeInput, 'scheduleAssignee');
    }
    setupEmployeeAutocomplete(
        document.querySelector('#equipmentLogForm [name="senderName"]'),
        'equipmentSender'
    );
    setupEmployeeAutocomplete(
        document.querySelector('#equipmentLogForm [name="recipientUnit"]'),
        'equipmentRecipientUnit'
    );
    setupEmployeeAutocomplete(
        document.querySelector('#equipmentLogForm [name="recipientName"]'),
        'equipmentRecipientName'
    );
    setupEmployeeAutocomplete(
        document.querySelector('#equipmentProposalForm [name="unit"]'),
        'equipmentProposalUnit'
    );
    setupEmployeeAutocomplete(
        document.querySelector('#equipmentProposalForm [name="proposer"]'),
        'equipmentProposalProposer'
    );
    setupEmployeeAutocomplete(
        document.querySelector('#equipmentProposalForm [name="recipient"]'),
        'equipmentProposalRecipient'
    );

    // ========== SEARCH EVENT LISTENERS ==========
    if (searchPeriod) {
        searchPeriod.addEventListener('change', function () {
            const period = this.value;
            searchDate.style.display = period === 'day' ? 'inline-block' : 'none';
            searchMonth.style.display = period === 'month' ? 'inline-block' : 'none';
            searchYear.style.display = period === 'year' ? 'inline-block' : 'none';
        });
    }

    if (searchBtn) {
        searchBtn.addEventListener('click', searchTasks);
    }


    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', clearSearch);
    }

    if (searchInput) {
        searchInput.addEventListener('input', function () {
            currentSearch.search = this.value.toLowerCase();
            updateClearSearchButton();
            searchTasks();
        });
        updateClearSearchButton();
    }
});

// Xóa modal khi click bên ngoài (backdrop)
modal.addEventListener("click", e => { if (e.target === modal) modal.style.display = "none"; });

// Xóa modal khi bấm phím Escape
document.addEventListener("keydown", e => { if (e.key === "Escape") modal.style.display = "none"; });

// Nút mở modal thêm công việc mới
if (document.getElementById("openAddModal")) {
    document.getElementById("openAddModal").onclick = async () => {
        if (!selectedDate) { await showCustomAlert("Vui lòng chọn ngày trước!"); return; }
        openModal("Thêm công việc");
    };
}



// Nút lưu trong modal thêm/sửa
if (saveTaskBtn) {
    saveTaskBtn.onclick = async () => {
        if (!isAdmin()) {
            await showCustomAlert('Bạn không có quyền thêm hoặc chỉnh sửa công việc.');
            return;
        }
        if (!selectedDate) {
            await showCustomAlert("Vui lòng chọn ngày trước!");
            return;
        }
        if (reminderEnabledInput?.checked && !reminderAtInput.value) {
            await showCustomAlert("Vui lòng chọn ngày và giờ nhắc.");
            reminderAtInput.focus();
            return;
        }
        const existingTaskId = taskIdField.value;
        const sourceDate = (existingTaskId && editingTaskLocation?.date) || selectedDate;
        if (!sourceDate) {
            await showCustomAlert("Vui lòng chọn ngày trước!");
            return;
        }
        const completionValue = completionInput.value.trim();
        const normalizedCompletion = completionValue ? (completionValue.toString().endsWith('%') ? completionValue.toString() : `${completionValue}%`) : '';
        const data = {
            content: contentInput.value.trim(),
            description: descriptionInput.value.trim(),
            requester: requesterInput.value.trim(),
            unit: unitInput.value.trim(),
            assignee: assigneeInput.value.trim(),
            startDate: startDateInput.value || '',
            endDate: endDateInput.value || '',
            result: resultInput.value.trim(),
            direction: directionInput.value.trim(),
            completion: normalizedCompletion,
            status: statusInput.value,
            note: noteInput.value.trim(),
            category: taskCategoryInput?.value || "",
            priority: taskPriorityInput?.value || "",
            reminderAt: reminderAtInput?.value || "",
            reminderLead: Number(reminderLeadInput?.value || 0),
            reminderRepeat: reminderRepeatInput?.value || "none",
            reminderEnabled: Boolean(reminderEnabledInput?.checked),
            taskDate: selectedDate
        };
        if (data.requester &&
            data.requester !== originalTaskRequesterValue &&
            (!selectedTaskRequesterUnit || data.unit !== selectedTaskRequesterUnit)) {
            await showCustomAlert('Vui lòng chọn Đơn vị thực hiện trước khi chọn Người yêu cầu.');
            unitInput.focus();
            return;
        }
        if ((data.startDate && !isValidYmd(data.startDate)) ||
            (data.endDate && !isValidYmd(data.endDate))) {
            await showCustomAlert('Ngày bắt đầu hoặc ngày kết thúc không hợp lệ.');
            return;
        }
        if (data.startDate && data.endDate && data.endDate < data.startDate) {
            await showCustomAlert('Ngày kết thúc không thể trước ngày bắt đầu.');
            return;
        }
        const targetDate = data.startDate || sourceDate;
        data.taskDate = targetDate;
        const [targetYear, targetMonth] = targetDate.split('-');
        const targetWeek = getWeekNumber(targetDate);
        const [sourceYear, sourceMonth] = sourceDate.split('-');
        const sourceLocation = editingTaskLocation || {
            date: sourceDate,
            year: sourceYear,
            month: sourceMonth,
            week: getWeekNumber(sourceDate)
        };
        const dateChanged = targetDate !== sourceDate;
        showLoading();
        try {
            if (existingTaskId) {
                if (dateChanged) {
                    const userId = getCurrentUserId();
                    if (!userId) throw new Error('Không xác định được tài khoản đang đăng nhập.');
                    const updates = {};
                    updates[`tasks/${userId}/${targetYear}/${targetMonth}/${targetWeek}/${targetDate}/${existingTaskId}`] = data;
                    updates[`tasks/${userId}/${sourceLocation.year}/${sourceLocation.month}/${sourceLocation.week}/${sourceLocation.date}/${existingTaskId}`] = null;
                    await update(ref(db), updates);
                } else {
                    await update(tasksRef(sourceLocation.year, sourceLocation.month, sourceLocation.week, sourceLocation.date, existingTaskId), data);
                }
                const changeDetails = buildTaskChangeDetails(editingTaskOriginalData, data);
                const dateChangeDetails = dateChanged ? `Ngày công việc: ${sourceDate} → ${targetDate}` : '';
                await recordTaskEdit('updated', data, targetDate, existingTaskId, [changeDetails, dateChangeDetails].filter(Boolean).join('\n'));
            } else {
                const newTaskRef = await push(tasksRef(targetYear, targetMonth, targetWeek, targetDate), data);
                const createDetails = buildTaskSummaryDetails(data, 'Tạo mới công việc');
                await recordTaskEdit('created', data, targetDate, newTaskRef.key, createDetails);
            }
            if (dateChanged) navigateToTaskDate(targetDate);
            // ẩn spinner trước khi hiển thị xác nhận
            hideLoading();
            if (existingTaskId && dateChanged) {
                await showCustomAlert(`✅ Đã cập nhật và chuyển công việc sang ngày ${formatDisplayDate(targetDate)}.`);
            } else if (existingTaskId) {
                await showCustomAlert("✅ Cập nhật công việc thành công!");
            } else if (dateChanged) {
                await showCustomAlert(`✅ Đã thêm công việc vào ngày ${formatDisplayDate(targetDate)}.`);
            } else {
                await showCustomAlert("✅ Thêm công việc mới thành công!");
            }
            modal.style.display = "none";
            editingTaskLocation = null;
            editingTaskOriginalData = null;
        } catch (error) {
            console.error(error);
            hideLoading();
            await showCustomAlert(`❌ Không thể lưu công việc: ${error.message || 'Lỗi không xác định'}`);
        } finally {
            // đảm bảo spinner đã bị ẩn nếu chưa
            hideLoading();
        }
    };
}

// Nút xuất nhanh cho ngày hiện tại (vẫn nằm cạnh thêm công việc)
if (document.getElementById("exportBtn")) {
    document.getElementById("exportBtn").onclick = async () => {
        if (!selectedDate) { await showCustomAlert("Vui lòng chọn ngày trước!"); return; }
        await performExport('day');
    };
}

// dropdown chọn cột
const columnBtn = document.getElementById('columnSelectBtn');
const columnDropdown = document.getElementById('columnDropdown');
if (columnBtn && columnDropdown) {
    columnBtn.onclick = () => {
        columnDropdown.style.display = columnDropdown.style.display === 'block' ? 'none' : 'block';
    };
    // khi click ngoài sẽ ẩn dropdown
    document.addEventListener('click', e => {
        if (!columnDropdown.contains(e.target) && e.target !== columnBtn) {
            columnDropdown.style.display = 'none';
        }
    });
}

// quản lý phần xuất trong menu
const exportTypeSelect = document.getElementById('exportType');
const exportWeekDiv = document.getElementById('exportWeek');
const exportMonthDiv = document.getElementById('exportMonth');
const exportRangeDiv = document.getElementById('exportRange');
if (exportTypeSelect) {
    exportTypeSelect.onchange = () => {
        const t = exportTypeSelect.value;
        exportWeekDiv.style.display = (t === 'week') ? 'block' : 'none';
        exportMonthDiv.style.display = (t === 'month') ? 'block' : 'none';
        exportRangeDiv.style.display = (t === 'range') ? 'block' : 'none';
    };
}

if (uploadTaskTemplateBtn && taskTemplateFile) {
    uploadTaskTemplateBtn.onclick = () => taskTemplateFile.click();
    taskTemplateFile.addEventListener('change', async () => {
        const file = taskTemplateFile.files?.[0];
        if (!file) return;
        uploadTaskTemplateBtn.disabled = true;
        showLoading();
        try {
            await uploadTaskExportTemplate(file);
            await refreshTaskTemplateStatus();
            await showCustomAlert('Đã tải mẫu xuất công việc lên thành công.');
        } catch (error) {
            console.error('Lỗi tải mẫu xuất công việc lên:', error);
            if (taskTemplateStatus) {
                taskTemplateStatus.textContent = `Tải file mẫu thất bại: ${error?.message || String(error)}`;
            }
            await showCustomAlert(`Không thể tải mẫu xuất: ${error?.message || String(error)}`);
        } finally {
            taskTemplateFile.value = '';
            uploadTaskTemplateBtn.disabled = false;
            hideLoading();
        }
    });
}

if (reloadTaskTemplateBtn) {
    reloadTaskTemplateBtn.onclick = async () => {
        reloadTaskTemplateBtn.disabled = true;
        showLoading('Đang tải lại dữ liệu file mẫu...');
        try {
            await refreshTaskTemplateStatus(true);
        } finally {
            reloadTaskTemplateBtn.disabled = false;
            hideLoading();
        }
    };
}

if (deleteTaskTemplateBtn) {
    deleteTaskTemplateBtn.onclick = async () => {
        if (!await showCustomConfirm('Bạn có chắc muốn xóa file mẫu xuất Công việc đã lưu không?')) return;
        deleteTaskTemplateBtn.disabled = true;
        showLoading('Đang xóa file mẫu...');
        try {
            await deleteTaskExportTemplate();
            taskTemplateStatus.textContent = 'Đã xóa file mẫu. Hãy tải mẫu Excel lên trước khi xuất Công việc.';
            await showCustomAlert('Đã xóa file mẫu thành công.');
        } catch (error) {
            console.error('Lỗi xóa file mẫu Công việc:', error);
            if (taskTemplateStatus) {
                taskTemplateStatus.textContent = `Không thể xóa file mẫu: ${error?.message || String(error)}`;
            }
            await showCustomAlert(`Không thể xóa file mẫu: ${error?.message || String(error)}`);
        } finally {
            deleteTaskTemplateBtn.disabled = false;
            hideLoading();
        }
    };
}

// nút xác nhận xuất trong menu
if (document.getElementById('exportConfirmBtn')) {
    document.getElementById('exportConfirmBtn').onclick = async () => {
        const t = exportTypeSelect ? exportTypeSelect.value : 'day';
        await performExport(t);
    };
}

// duplicate weekSelect values for export week
function updateExportWeekOptions(baseSelect) {
    const dest = document.getElementById('exportWeekSelect');
    if (!dest || !baseSelect) return;
    dest.innerHTML = baseSelect.innerHTML;
    dest.value = baseSelect.value;
}

function updateImportWeekOptions(baseSelect) {
    const dest = document.getElementById('importWeekSelect');
    if (!dest || !baseSelect) return;
    dest.innerHTML = baseSelect.innerHTML;
    dest.value = baseSelect.value;
}

// whenever populateWeekSelect is called, mirror it
const originalPopulateWeekSelect = populateWeekSelect;
populateWeekSelect = function (dateStr) {
    originalPopulateWeekSelect(dateStr);
    const base = document.getElementById('weekSelect');
    updateExportWeekOptions(base);
    updateImportWeekOptions(base);
};

// quản lý phần import trong menu (hiển thị các control theo loại import)
const importTypeSelect = document.getElementById('importType');
const importWeekDiv = document.getElementById('importWeek');
const importMonthDiv = document.getElementById('importMonth');
const importRangeDiv = document.getElementById('importRange');
if (importTypeSelect) {
    importTypeSelect.onchange = () => {
        const t = importTypeSelect.value;
        importWeekDiv.style.display = (t === 'week') ? 'block' : 'none';
        importMonthDiv.style.display = (t === 'month') ? 'block' : 'none';
        importRangeDiv.style.display = (t === 'range') ? 'block' : 'none';
    };
}

// Nút chuyển tháng tiếp theo
nextBtn.addEventListener("click", () => {
    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    renderCalendar();
});

// Nút chuyển tháng trước
prevBtn.addEventListener("click", () => {
    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    renderCalendar();
});

/* ========== TỰ ĐỘNG CHỌN HÔM NAY ========== */
/**
 * Khởi động ứng dụng: Vẽ lịch, cấu hình quyền theo role, và tự động chọn hôm nay
 * Hàm này được gọi sau khi người dùng đăng nhập thành công
 */
function getTaskEndDate(task) {
    return task.endDate || task.taskDate || '';
}

function escapeTaskAttribute(value) {
    return String(value || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function getTaskCategoryPriorityMarkup(task) {
    const priority = task.priority ? `<span class="priority-badge priority-${escapeTaskAttribute(task.priority).replace(/\s/g, '-')}" title="Độ ưu tiên">${escapeTaskAttribute(task.priority)}</span>` : '';
    const category = task.category ? `<span class="category-badge" title="Phân loại">${escapeTaskAttribute(task.category)}</span>` : '';
    return `${priority}${category}`;
}

function getTaskReminderMarkup(task) {
    return task.reminderEnabled === true && task.reminderAt
        ? '<span class="task-reminder-badge" title="Công việc này đã bật lịch nhắc" aria-label="Đã bật nhắc">🔔</span>'
        : '';
}

function syncReminderInputs() {
    const enabled = Boolean(reminderEnabledInput?.checked);
    if (reminderStatus) reminderStatus.hidden = !enabled;
    reminderOptionFields.forEach(field => {
        field.hidden = !enabled;
    });
    [reminderAtInput, reminderLeadInput, reminderRepeatInput].forEach(input => {
        if (input) input.disabled = !enabled;
    });
}

function getNextReminderTime(reminderAt, repeat, leadMinutes, now = new Date()) {
    const occurrence = new Date(`${reminderAt}:00`);
    if (Number.isNaN(occurrence.getTime())) return null;
    const leadMs = Number(leadMinutes || 0) * 60 * 1000;
    let notifyAt = new Date(occurrence.getTime() - leadMs);
    if (repeat === 'none') return notifyAt > now ? notifyAt : null;

    while (notifyAt <= now) {
        if (repeat === 'monthly') {
            const day = occurrence.getDate();
            occurrence.setDate(1);
            occurrence.setMonth(occurrence.getMonth() + 1);
            occurrence.setDate(Math.min(day, new Date(occurrence.getFullYear(), occurrence.getMonth() + 1, 0).getDate()));
        } else {
            occurrence.setDate(occurrence.getDate() + (repeat === 'weekly' ? 7 : 1));
        }
        notifyAt = new Date(occurrence.getTime() - leadMs);
    }
    return notifyAt;
}

function unlockReminderAudio() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return;
    try {
        if (!reminderAudioContext) reminderAudioContext = new AudioContextConstructor();
        if (reminderAudioContext.state === 'suspended') {
            reminderAudioContext.resume().catch(error => console.error('Không thể bật âm thanh nhắc việc:', error));
        }
    } catch (error) {
        console.error('Không thể khởi tạo âm thanh nhắc việc:', error);
    }
}

function playReminderSound() {
    if (!reminderAudioContext || reminderAudioContext.state !== 'running') return;
    const now = reminderAudioContext.currentTime;
    const oscillator = reminderAudioContext.createOscillator();
    const volume = reminderAudioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, now);
    oscillator.frequency.setValueAtTime(660, now + 0.18);
    volume.gain.setValueAtTime(0.0001, now);
    volume.gain.exponentialRampToValueAtTime(0.18, now + 0.03);
    volume.gain.setValueAtTime(0.18, now + 0.22);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    oscillator.connect(volume);
    volume.connect(reminderAudioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.46);
}

function unlockReminderAudioOnFirstInteraction() {
    document.removeEventListener('pointerdown', unlockReminderAudioOnFirstInteraction);
    document.removeEventListener('keydown', unlockReminderAudioOnFirstInteraction);
    unlockReminderAudio();
}

document.addEventListener('pointerdown', unlockReminderAudioOnFirstInteraction, { once: true });
document.addEventListener('keydown', unlockReminderAudioOnFirstInteraction, { once: true });

function scheduleTaskReminder(key, task) {
    if (taskReminderTimers.has(key)) {
        const existing = taskReminderTimers.get(key);
        const signature = JSON.stringify([task.reminderEnabled, task.reminderAt, task.reminderLead, task.reminderRepeat, task.content, task.description]);
        if (existing.signature === signature) return;
        clearTimeout(existing.timer);
        taskReminderTimers.delete(key);
    }

    if (task.reminderEnabled !== true || !task.reminderAt) return;

    const signature = JSON.stringify([task.reminderEnabled, task.reminderAt, task.reminderLead, task.reminderRepeat, task.content, task.description]);
    const notifyAt = getNextReminderTime(task.reminderAt, task.reminderRepeat || 'none', task.reminderLead, new Date());
    if (!notifyAt) return;

    const maxTimeout = 2147483647;
    const delay = Math.max(0, notifyAt.getTime() - Date.now());
    const timer = setTimeout(() => {
        const current = taskReminderTimers.get(key);
        if (!current || current.signature !== signature) return;
        if (Date.now() < notifyAt.getTime()) {
            taskReminderTimers.delete(key);
            scheduleTaskReminder(key, task);
            return;
        }

        taskReminderTimers.delete(key);
        try {
            playReminderSound();
        } catch (error) {
            console.error('Không thể phát âm thanh nhắc việc:', error);
        }
        try {
            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification(task.content || 'Nhắc công việc', {
                    body: task.description || 'Đã đến thời gian nhắc việc.',
                    tag: `task-reminder-${key}-${notifyAt.getTime()}`
                });
            }
        } catch (error) {
            console.error('Không thể hiển thị thông báo nhắc việc:', error);
        }
        if (task.reminderRepeat && task.reminderRepeat !== 'none') scheduleTaskReminder(key, task);
    }, Math.min(delay, maxTimeout));
    taskReminderTimers.set(key, { timer, signature });
}

function clearTaskReminderTimers() {
    taskReminderTimers.forEach(({ timer }) => clearTimeout(timer));
    taskReminderTimers.clear();
}

function initTaskReminderSystem() {
    if (reminderEnabledInput) {
        reminderEnabledInput.onchange = async () => {
            syncReminderInputs();
            if (!reminderEnabledInput.checked) return;
            unlockReminderAudio();
            if (!('Notification' in window)) {
                await showCustomAlert('Trình duyệt này không hỗ trợ thông báo.');
                return;
            }
            if (Notification.permission === 'denied') {
                await showCustomAlert('Thông báo đang bị chặn. Hãy bật quyền thông báo trong cài đặt trình duyệt.');
                return;
            }
            if (Notification.permission === 'default') {
                try {
                    const permission = await Notification.requestPermission();
                    if (permission !== 'granted') {
                        await showCustomAlert('Trình duyệt chưa cấp quyền thông báo. Hãy bật quyền thông báo để nhận nhắc việc.');
                    }
                } catch (error) {
                    console.error('Không thể xin quyền thông báo:', error);
                    await showCustomAlert('Không thể bật thông báo trình duyệt.');
                }
            }
        };
        syncReminderInputs();
    }

    if (taskReminderUnsubscribe) taskReminderUnsubscribe();
    clearTaskReminderTimers();
    const uid = getCurrentUserId();
    if (!uid) return;

    taskReminderUnsubscribe = onValue(tasksRef(), snap => {
        const activeKeys = new Set();
        if (snap.exists()) {
            snap.forEach(yearSnap => yearSnap.forEach(monthSnap =>
                monthSnap.forEach(weekSnap => weekSnap.forEach(dateSnap =>
                    dateSnap.forEach(taskSnap => {
                        const task = taskSnap.val();
                        const key = [yearSnap.key, monthSnap.key, weekSnap.key, dateSnap.key, taskSnap.key].join('/');
                        if (task.reminderEnabled === true && task.reminderAt) {
                            activeKeys.add(key);
                            scheduleTaskReminder(key, task);
                        }
                    })
                ))
            ));
        }
        taskReminderTimers.forEach(({ timer }, key) => {
            if (!activeKeys.has(key)) {
                clearTimeout(timer);
                taskReminderTimers.delete(key);
            }
        });
    }, error => console.error('Lỗi theo dõi nhắc việc:', error));
}

function startApp() {
    applyRolePermissions();
    initTaskReminderSystem();
    // Tải danh sách các ngày đặc biệt từ Firebase trước
    Promise.all([loadNbDays(), loadNlDays(), loadTlDays(), loadTetDays()]).then(() => {
        renderCalendar();
        applyRolePermissions(); // Áp dụng quyền dựa trên role

        const today = new Date();
        const y = today.getFullYear();
        const m = today.getMonth();
        const d = today.getDate();

        const dateStr = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

        setTimeout(() => {
            const days = document.querySelectorAll(".day");
            days.forEach(dayEl => {
                if (dayEl.innerText.trim() == d) {
                    selectDate(dateStr, dayEl);
                }
            });
            populateWeekSelect(dateStr);
        }, 100);
    });
}

/* ========== NHÂN BẢN NÂNG CAO ========== */
/**
 * Khởi tạo các biến và phần tử DOM cho tính năng nhân bản nâng cao
 * Nhân bản công việc sang nhiều ngày / tuần / tháng khác nhau
 */
const advModal = document.getElementById("advancedDuplicateModal");
const closeAdvModal = document.getElementById("closeAdvancedDuplicate");
const duplicateType = document.getElementById("duplicateType");
const multiDatePicker = document.getElementById("multiDatePicker");
const addDateBtn = document.getElementById("addDateBtn");
const dateList = document.getElementById("dateList");
const confirmAdvBtn = document.getElementById("confirmAdvancedDuplicate");

const multiDateBox = document.getElementById("multiDateBox");
const weekBox = document.getElementById("weekBox");
const monthBox = document.getElementById("monthBox");
const targetWeekSelect = document.getElementById("targetWeekSelect");
const targetMonthPicker = document.getElementById("targetMonthPicker");
const duplicateSourceTaskBox = document.getElementById("duplicateSourceTaskBox");
const duplicateSourceTaskList = document.getElementById("duplicateSourceTaskList");
const duplicateSelectAllTasks = document.getElementById("duplicateSelectAllTasks");

// Danh sách các ngày được chọn để nhân bản vào
let advancedDates = [];
let advancedSourceTasks = {};
let selectedAdvancedTaskKeys = new Set();

function getAdvancedTaskKey(sourceDate, key, index) {
    return `${sourceDate}|${key || `index-${index}`}`;
}

async function loadAdvancedSourceTaskSelection() {
    if (!selectedDate || !duplicateSourceTaskList) return;
    const [year, month] = selectedDate.split("-");
    const weekId = getWeekNumber(selectedDate);
    advancedSourceTasks = {};
    duplicateSourceTaskList.replaceChildren();

    try {
        if (duplicateType.value === "week") {
            const snap = await get(tasksRef(year, month, weekId));
            if (snap.exists()) {
                snap.forEach(dateSnap => {
                    advancedSourceTasks[dateSnap.key] = [];
                    dateSnap.forEach((taskSnap, index) => {
                        advancedSourceTasks[dateSnap.key].push({
                            key: taskSnap.key,
                            task: taskSnap.val(),
                            sourceDate: dateSnap.key
                        });
                    });
                });
            }
        } else if (duplicateType.value === "month") {
            const snap = await get(tasksRef(year, month));
            if (snap.exists()) {
                snap.forEach(weekSnap => {
                    weekSnap.forEach(dateSnap => {
                        advancedSourceTasks[dateSnap.key] = [];
                        dateSnap.forEach(taskSnap => {
                            advancedSourceTasks[dateSnap.key].push({
                                key: taskSnap.key,
                                task: taskSnap.val(),
                                sourceDate: dateSnap.key
                            });
                        });
                    });
                });
            }
        } else {
            const snap = await get(tasksRef(year, month, weekId, selectedDate));
            advancedSourceTasks[selectedDate] = [];
            if (snap.exists()) {
                snap.forEach(taskSnap => {
                    advancedSourceTasks[selectedDate].push({
                        key: taskSnap.key,
                        task: taskSnap.val(),
                        sourceDate: selectedDate
                    });
                });
            }
        }

        selectedAdvancedTaskKeys = new Set();
        let taskIndex = 0;
        for (const [sourceDate, records] of Object.entries(advancedSourceTasks)) {
            for (let index = 0; index < records.length; index++) {
                const record = records[index];
                const taskKey = getAdvancedTaskKey(sourceDate, record.key, index);
                selectedAdvancedTaskKeys.add(taskKey);
                const row = document.createElement("label");
                row.className = "advanced-duplicate-task-row";

                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.checked = true;
                checkbox.className = "advanced-duplicate-task-checkbox";
                checkbox.dataset.taskKey = taskKey;
                checkbox.onchange = () => {
                    if (checkbox.checked) selectedAdvancedTaskKeys.add(taskKey);
                    else selectedAdvancedTaskKeys.delete(taskKey);
                    duplicateSelectAllTasks.checked =
                        selectedAdvancedTaskKeys.size === duplicateSourceTaskList.querySelectorAll('input[data-task-key]').length;
                };

                const text = document.createElement("span");
                text.className = "advanced-duplicate-task-text";
                text.textContent = `${formatDisplayDate(sourceDate)} — ${record.task?.content || `(Công việc ${++taskIndex})`}`;
                row.append(checkbox, text);
                duplicateSourceTaskList.appendChild(row);
            }
        }

        duplicateSelectAllTasks.checked = selectedAdvancedTaskKeys.size > 0;
        if (selectedAdvancedTaskKeys.size === 0) {
            duplicateSourceTaskList.textContent = "Không có công việc để chọn.";
        }
    } catch (error) {
        console.error("Không thể tải danh sách công việc để nhân bản:", error);
        duplicateSourceTaskList.textContent = "Không thể tải danh sách công việc.";
    }
}

duplicateSelectAllTasks?.addEventListener("change", () => {
    duplicateSourceTaskList.querySelectorAll("input[data-task-key]").forEach(checkbox => {
        checkbox.checked = duplicateSelectAllTasks.checked;
        if (duplicateSelectAllTasks.checked) selectedAdvancedTaskKeys.add(checkbox.dataset.taskKey);
        else selectedAdvancedTaskKeys.delete(checkbox.dataset.taskKey);
    });
});

/**
 * Xử lý thay đổi loại nhân bản (ngày, tuần, tháng)
 * Hiển thị/ẩn các box tương ứng với loại nhân bản được chọn
 */
duplicateType.onchange = async () => {
    multiDateBox.style.display = "none";
    weekBox.style.display = "none";
    monthBox.style.display = "none";

    // Hiển thị box tương ứng với loại nhân bản được chọn
    if (duplicateType.value === "multi") {
        multiDateBox.style.display = "block";
    } else if (duplicateType.value === "week") {
        weekBox.style.display = "block";
        // Tải danh sách các tuần tiếp theo có thể chọn để nhân bản vào
        await populateTargetWeeks();
    } else if (duplicateType.value === "month") {
        monthBox.style.display = "block";
        // Đặt tháng tiếp theo là mặc định
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        const ym = `${nextMonth.getFullYear()}-${pad(nextMonth.getMonth() + 1)}`;
        targetMonthPicker.value = ym;
    }
    await loadAdvancedSourceTaskSelection();
};

/**
 * Tải danh sách các tuần tiếp theo để có thể chọn nhân bản vào
 * Hiển thị tất cả các tuần của tháng hiện tại và tháng tiếp theo
 */
async function populateTargetWeeks() {
    if (!selectedDate) return;

    const [y, m] = selectedDate.split("-");
    const currentWeek = parseInt(getWeekNumber(selectedDate).replace("week", ""));

    targetWeekSelect.innerHTML = '<option value="">-- Chọn tuần --</option>';

    // Lấy tháng hiện tại và tháng tiếp theo
    let year = parseInt(y);
    let month = parseInt(m);
    let weeks = [];

    // Thêm tất cả các tuần của tháng hiện tại
    const currentMonthDays = new Date(year, month, 0).getDate();
    // Tính thứ 2 đầu tiên của tháng
    const firstDayOfMonth = new Date(year, month - 1, 1);
    const firstMondayDate = ((8 - firstDayOfMonth.getDay()) % 7) + 1;
    const maxWeek = 1 + Math.ceil((currentMonthDays - firstMondayDate + 1) / 7);
    for (let w = 1; w <= maxWeek; w++) {
        const range = getWeekStartEnd(year, month, w);
        const label = `Tuần ${w} - ${pad(month)}/${year} (${range.startStr} - ${range.endStr})`;
        weeks.push({ week: w, year, month, label });
    }

    // Thêm các tuần của tháng tiếp theo
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    const nextMonthDays = new Date(nextYear, nextMonth, 0).getDate();
    const firstDayNext = new Date(nextYear, nextMonth - 1, 1);
    const firstMondayNext = ((8 - firstDayNext.getDay()) % 7) + 1;
    const nextMaxWeek = 1 + Math.ceil((nextMonthDays - firstMondayNext + 1) / 7);
    for (let w = 1; w <= Math.min(nextMaxWeek, 6); w++) {
        const range = getWeekStartEnd(nextYear, nextMonth, w);
        const label = `Tuần ${w} - ${pad(nextMonth)}/${nextYear}  (${range.startStr} - ${range.endStr})`;
        weeks.push({ week: w, year: nextYear, month: nextMonth, label });
    }

    // Thêm các tuần vào dropdown
    weeks.forEach(w => {
        // (bỏ qua logs debug)
        const opt = document.createElement("option");
        opt.value = `${w.year}|${pad(w.month)}|week${w.week}`;
        opt.textContent = w.label;
        targetWeekSelect.appendChild(opt);
    });
}

/* ========== NB SELECT MODAL ========== */
// Render lịch trong modal NB
/* ========== NB SELECT MODAL FUNCTIONS ========== */

// Populate năm vào select
function populateYearSelect() {
    const currentYear = new Date().getFullYear();

    if (nbYearSelect) {
        nbYearSelect.innerHTML = "";
        for (let y = currentYear - 1; y <= currentYear + 5; y++) {
            const opt = document.createElement("option");
            opt.value = y;
            opt.textContent = y;
            if (y === currentYear) opt.selected = true;
            nbYearSelect.appendChild(opt);
        }
    }

    if (nlYearSelect) {
        nlYearSelect.innerHTML = "";
        for (let y = currentYear - 1; y <= currentYear + 5; y++) {
            const opt = document.createElement("option");
            opt.value = y;
            opt.textContent = y;
            if (y === currentYear) opt.selected = true;
            nlYearSelect.appendChild(opt);
        }
    }

    if (tlYearSelect) {
        tlYearSelect.innerHTML = "";
        for (let y = currentYear - 1; y <= currentYear + 5; y++) {
            const opt = document.createElement("option");
            opt.value = y;
            opt.textContent = y;
            if (y === currentYear) opt.selected = true;
            tlYearSelect.appendChild(opt);
        }
    }
}

// Populate tháng vào list
function populateMonthList() {
    const year = parseInt(nbYearSelect.value);
    nbMonthList.innerHTML = "";

    for (let m = 1; m <= 12; m++) {
        const monthDiv = document.createElement("div");
        monthDiv.style.padding = "12px";
        monthDiv.style.background = "#e7f3ff";
        monthDiv.style.border = "1px solid #b3d9ff";
        monthDiv.style.borderRadius = "6px";
        monthDiv.style.cursor = "pointer";
        monthDiv.style.textAlign = "center";
        monthDiv.style.fontWeight = "600";
        monthDiv.style.color = "#0056b3";
        monthDiv.style.transition = "all 0.2s";
        monthDiv.innerHTML = `Tháng ${m}`;

        monthDiv.onmouseover = () => {
            monthDiv.style.background = "#0056b3";
            monthDiv.style.color = "#fff";
            monthDiv.style.transform = "scale(1.05)";
        };
        monthDiv.onmouseout = () => {
            monthDiv.style.background = "#e7f3ff";
            monthDiv.style.color = "#0056b3";
            monthDiv.style.transform = "scale(1)";
        };

        monthDiv.onclick = () => {
            nbSelectedYear = year;
            nbSelectedMonth = m;
            renderCalendarForMonth(year, m);
        };

        nbMonthList.appendChild(monthDiv);
    }
}

// tương tự cho NL
function populateNlMonthList() {
    const year = parseInt(nlYearSelect.value);
    nlMonthList.innerHTML = "";

    for (let m = 1; m <= 12; m++) {
        const monthDiv = document.createElement("div");
        monthDiv.style.padding = "12px";
        monthDiv.style.background = "#ffe7e7";
        monthDiv.style.border = "1px solid #ffb3b3";
        monthDiv.style.borderRadius = "6px";
        monthDiv.style.cursor = "pointer";
        monthDiv.style.textAlign = "center";
        monthDiv.style.fontWeight = "600";
        monthDiv.style.color = "#a30000";
        monthDiv.style.transition = "all 0.2s";
        monthDiv.innerHTML = `Tháng ${m}`;

        monthDiv.onmouseover = () => {
            monthDiv.style.background = "#a30000";
            monthDiv.style.color = "#fff";
            monthDiv.style.transform = "scale(1.05)";
        };
        monthDiv.onmouseout = () => {
            monthDiv.style.background = "#ffe7e7";
            monthDiv.style.color = "#a30000";
            monthDiv.style.transform = "scale(1)";
        };

        monthDiv.onclick = () => {
            nlSelectedYear = year;
            nlSelectedMonth = m;
            renderNlCalendarForMonth(year, m);
        };

        nlMonthList.appendChild(monthDiv);
    }
}

function populateTlMonthList() {
    if (!tlYearSelect || !tlMonthList) return;
    const year = parseInt(tlYearSelect.value);
    tlMonthList.innerHTML = "";

    for (let m = 1; m <= 12; m++) {
        const monthDiv = document.createElement("div");
        monthDiv.style.padding = "12px";
        monthDiv.style.background = "#f3e8ff";
        monthDiv.style.border = "1px solid #d8b4fe";
        monthDiv.style.borderRadius = "6px";
        monthDiv.style.cursor = "pointer";
        monthDiv.style.textAlign = "center";
        monthDiv.style.fontWeight = "600";
        monthDiv.style.color = "#7c3aed";
        monthDiv.innerHTML = `Tháng ${m}`;
        monthDiv.onmouseover = () => {
            monthDiv.style.background = "#8b5cf6";
            monthDiv.style.color = "#fff";
        };
        monthDiv.onmouseout = () => {
            monthDiv.style.background = "#f3e8ff";
            monthDiv.style.color = "#7c3aed";
        };
        monthDiv.onclick = () => {
            tlSelectedYear = year;
            tlSelectedMonth = m;
            renderTlCalendarForMonth(year, m);
        };
        tlMonthList.appendChild(monthDiv);
    }
}


// Render lịch cho tháng được chọn
function renderCalendarForMonth(year, month) {
    monthSelectSection.style.display = "none";
    calendarSelectSection.style.display = "block";

    nbCalendarTitle.innerText = `Tháng ${month} - ${year}`;

    const first = (new Date(year, month - 1, 1).getDay() + 6) % 7;
    const last = new Date(year, month, 0).getDate();

    nbCalendarDays.innerHTML = "";

    // Thêm ô trống
    for (let i = 0; i < first; i++) {
        const emptyDiv = document.createElement("div");
        emptyDiv.style.background = "#f9f9f9";
        emptyDiv.style.height = "60px";
        emptyDiv.style.borderRadius = "6px";
        nbCalendarDays.appendChild(emptyDiv);
    }

    // Thêm các ngày
    for (let d = 1; d <= last; d++) {
        const ds = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const dayDiv = document.createElement("div");
        dayDiv.style.background = "#fff";
        dayDiv.style.border = "1px solid #ddd";
        dayDiv.style.padding = "8px";
        dayDiv.style.borderRadius = "6px";
        dayDiv.style.cursor = "pointer";
        dayDiv.style.height = "60px";
        dayDiv.style.display = "flex";
        dayDiv.style.alignItems = "center";
        dayDiv.style.justifyContent = "center";
        dayDiv.style.fontWeight = "600";
        dayDiv.style.fontSize = "16px";
        dayDiv.style.transition = "all 0.2s";
        dayDiv.innerHTML = `${d}`;

        // Check nếu ngày đã được chọn trong temp list
        const isSelected = nbTempSelectedDates.includes(ds);
        if (isSelected) {
            dayDiv.style.background = "#28a745";
            dayDiv.style.borderColor = "#28a745";
            dayDiv.style.color = "#fff";
        }

        // Hover effect
        dayDiv.onmouseover = () => {
            if (!isSelected) {
                dayDiv.style.background = "#e8f4f8";
            }
            dayDiv.style.boxShadow = "0 2px 8px rgba(0,0,0,0.15)";
            dayDiv.style.transform = "scale(1.05)";
        };
        dayDiv.onmouseout = () => {
            dayDiv.style.background = isSelected ? "#28a745" : "#fff";
            dayDiv.style.boxShadow = "none";
            dayDiv.style.transform = "scale(1)";
        };

        // Click để toggle selection
        dayDiv.onclick = () => {
            if (nbTempSelectedDates.includes(ds)) {
                nbTempSelectedDates = nbTempSelectedDates.filter(d => d !== ds);
            } else {
                nbTempSelectedDates.push(ds);
            }
            updateSelectedDatesList();
            renderCalendarForMonth(year, month);
        };

        nbCalendarDays.appendChild(dayDiv);
    }
}

// NL version of calendar rendering
function renderNlCalendarForMonth(year, month) {
    nlMonthSelectSection.style.display = "none";
    nlCalendarSelectSection.style.display = "block";

    nlCalendarTitle.innerText = `Tháng ${month} - ${year}`;

    const first = (new Date(year, month - 1, 1).getDay() + 6) % 7;
    const last = new Date(year, month, 0).getDate();

    nlCalendarDays.innerHTML = "";

    // Thêm ô trống
    for (let i = 0; i < first; i++) {
        const emptyDiv = document.createElement("div");
        emptyDiv.style.background = "#f9f9f9";
        emptyDiv.style.height = "60px";
        emptyDiv.style.borderRadius = "6px";
        nlCalendarDays.appendChild(emptyDiv);
    }

    // Thêm các ngày
    for (let d = 1; d <= last; d++) {
        const ds = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const dayDiv = document.createElement("div");
        dayDiv.style.background = "#fff";
        dayDiv.style.border = "1px solid #ddd";
        dayDiv.style.padding = "8px";
        dayDiv.style.borderRadius = "6px";
        dayDiv.style.cursor = "pointer";
        dayDiv.style.height = "60px";
        dayDiv.style.display = "flex";
        dayDiv.style.alignItems = "center";
        dayDiv.style.justifyContent = "center";
        dayDiv.style.fontWeight = "600";
        dayDiv.style.fontSize = "16px";
        dayDiv.style.transition = "all 0.2s";
        dayDiv.innerHTML = `${d}`;

        const isSelected = nlTempSelectedDates.includes(ds);
        if (isSelected) {
            dayDiv.style.background = "#007bff";
            dayDiv.style.borderColor = "#007bff";
            dayDiv.style.color = "#fff";
        }

        dayDiv.onmouseover = () => {
            if (!isSelected) dayDiv.style.background = "#e8f0fe";
            dayDiv.style.boxShadow = "0 2px 8px rgba(0,0,0,0.15)";
            dayDiv.style.transform = "scale(1.05)";
        };
        dayDiv.onmouseout = () => {
            dayDiv.style.background = isSelected ? "#007bff" : "#fff";
            dayDiv.style.boxShadow = "none";
            dayDiv.style.transform = "scale(1)";
        };

        dayDiv.onclick = () => {
            if (nlTempSelectedDates.includes(ds)) {
                nlTempSelectedDates = nlTempSelectedDates.filter(d => d !== ds);
            } else {
                nlTempSelectedDates.push(ds);
            }
            updateNlSelectedDatesList();
            renderNlCalendarForMonth(year, month);
        };

        nlCalendarDays.appendChild(dayDiv);
    }
}

function renderTlCalendarForMonth(year, month) {
    tlMonthSelectSection.style.display = "none";
    tlCalendarSelectSection.style.display = "block";
    tlCalendarTitle.innerText = `Tháng ${month} - ${year}`;

    const first = (new Date(year, month - 1, 1).getDay() + 6) % 7;
    const last = new Date(year, month, 0).getDate();
    tlCalendarDays.innerHTML = "";

    for (let i = 0; i < first; i++) {
        const emptyDiv = document.createElement("div");
        emptyDiv.style.height = "60px";
        tlCalendarDays.appendChild(emptyDiv);
    }

    for (let d = 1; d <= last; d++) {
        const ds = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const dayDiv = document.createElement("div");
        dayDiv.style.background = "#fff";
        dayDiv.style.border = "1px solid #ddd";
        dayDiv.style.padding = "8px";
        dayDiv.style.borderRadius = "6px";
        dayDiv.style.cursor = "pointer";
        dayDiv.style.height = "60px";
        dayDiv.style.display = "flex";
        dayDiv.style.alignItems = "center";
        dayDiv.style.justifyContent = "center";
        dayDiv.style.fontWeight = "600";
        dayDiv.style.fontSize = "16px";
        dayDiv.innerHTML = `${d}`;
        const isSelected = tlTempSelectedDates.includes(ds);
        if (isSelected) {
            dayDiv.style.background = "#8b5cf6";
            dayDiv.style.borderColor = "#8b5cf6";
            dayDiv.style.color = "#fff";
        }
        dayDiv.onclick = () => {
            tlTempSelectedDates = tlTempSelectedDates.includes(ds)
                ? tlTempSelectedDates.filter(date => date !== ds)
                : [...tlTempSelectedDates, ds];
            updateTlSelectedDatesList();
            renderTlCalendarForMonth(year, month);
        };
        tlCalendarDays.appendChild(dayDiv);
    }
}


// Update danh sách ngày được chọn
function updateSelectedDatesList() {
    nbSelectedDatesList.innerHTML = "";
    if (nbTempSelectedDates.length === 0) {
        nbNoDatesMsg.style.display = "block";
    } else {
        nbNoDatesMsg.style.display = "none";
        nbTempSelectedDates.sort().forEach(ds => {
            const badge = document.createElement("span");
            badge.style.background = "#28a745";
            badge.style.color = "#fff";
            badge.style.padding = "6px 10px";
            badge.style.borderRadius = "12px";
            badge.style.fontSize = "13px";
            badge.style.fontWeight = "600";
            badge.innerHTML = formatDisplayDate(ds);
            nbSelectedDatesList.appendChild(badge);
        });
    }
}

// Cập nhật danh sách ngày được chọn cho NL
function updateNlSelectedDatesList() {
    nlSelectedDatesList.innerHTML = "";
    if (nlTempSelectedDates.length === 0) {
        nlNoDatesMsg.style.display = "block";
    } else {
        nlNoDatesMsg.style.display = "none";
        nlTempSelectedDates.sort().forEach(ds => {
            const badge = document.createElement("span");
            badge.style.background = "#007bff";
            badge.style.color = "#fff";
            badge.style.padding = "6px 10px";
            badge.style.borderRadius = "12px";
            badge.style.fontSize = "13px";
            badge.style.fontWeight = "600";
            badge.innerHTML = formatDisplayDate(ds);
            nlSelectedDatesList.appendChild(badge);
        });
    }
}

function updateTlSelectedDatesList() {
    tlSelectedDatesList.innerHTML = "";
    if (tlTempSelectedDates.length === 0) {
        tlNoDatesMsg.style.display = "block";
    } else {
        tlNoDatesMsg.style.display = "none";
        tlTempSelectedDates.sort().forEach(ds => {
            const badge = document.createElement("span");
            badge.style.background = "#8b5cf6";
            badge.style.color = "#fff";
            badge.style.padding = "6px 10px";
            badge.style.borderRadius = "12px";
            badge.style.fontSize = "13px";
            badge.style.fontWeight = "600";
            badge.innerHTML = formatDisplayDate(ds);
            tlSelectedDatesList.appendChild(badge);
        });
    }
}

// quản lý NB qua sidebar
const manageNbDateInput = document.getElementById('manageNbDate');
const deleteNbBtn = document.getElementById('deleteNbBtn');
const changeNbBtn = document.getElementById('changeNbBtn');

async function removeManagedDay(type, dateStr) {
    const [year, month, day] = dateStr.split('-');
    const dayCache = type === 'NB' ? nbDays : type === 'NL' ? nlDays : type === 'TL' ? tlDays : tetDays;
    const dayRef = type === 'NB' ? nbRef(year, month, day) : type === 'NL' ? nlRef(year, month, day) : type === 'TL' ? tlRef(year, month, day) : tetRef(year, month, day);
    try {
        await remove(dayRef);
        delete dayCache[dateStr];
        return true;
    } catch (e) {
        console.error(`Lỗi xóa ngày ${type}:`, e);
        await showCustomAlert(`❌ Không thể xóa ngày ${type}: ${e && e.message ? e.message : String(e)}`);
        return false;
    }
}

async function moveManagedDay(type, oldDate, newDate) {
    if (!isValidYmd(newDate)) {
        await showCustomAlert('Ngày mới không hợp lệ. Vui lòng nhập ngày theo định dạng YYYY-MM-DD.');
        return false;
    }
    if (newDate === oldDate) {
        await showCustomAlert('Ngày mới phải khác ngày hiện tại.');
        return false;
    }

    const targetAlreadyMarked = type === 'NB' ? isNbDay(newDate) : type === 'NL' ? isNlDay(newDate) : type === 'TL' ? isTlDay(newDate) : isTetDay(newDate);
    const targetConflicts = type === 'NB'
        ? (isNlDay(newDate) || isTlDay(newDate) || isTetDay(newDate))
        : type === 'NL'
            ? (isNbDay(newDate) || isTlDay(newDate) || isTetDay(newDate))
            : type === 'TL'
                ? (isNbDay(newDate) || isNlDay(newDate) || isTetDay(newDate))
                : (isNbDay(newDate) || isNlDay(newDate) || isTlDay(newDate));
    if (targetAlreadyMarked || targetConflicts) {
        await showCustomAlert('Ngày mới đã được đánh dấu NB/NL/TL/TẾT, vui lòng chọn ngày khác.');
        return false;
    }

    const [oldYear, oldMonth, oldDay] = oldDate.split('-');
    const [newYear, newMonth, newDay] = newDate.split('-');
    const collection = type === 'NB' ? 'nbDays' : type === 'NL' ? 'nlDays' : type === 'TL' ? 'tlDays' : 'tetDays';
    const uid = getCurrentUserId();
    const updates = {
        [`${collection}/${uid}/${oldYear}/${oldMonth}/${oldDay}`]: null,
        [`${collection}/${uid}/${newYear}/${newMonth}/${newDay}`]: true
    };
    try {
        await update(ref(db), updates);
        const dayCache = type === 'NB' ? nbDays : type === 'NL' ? nlDays : type === 'TL' ? tlDays : tetDays;
        delete dayCache[oldDate];
        dayCache[newDate] = true;
        return true;
    } catch (e) {
        console.error(`Lỗi đổi ngày ${type}:`, e);
        await showCustomAlert(`❌ Không thể đổi ngày ${type}: ${e && e.message ? e.message : String(e)}`);
        return false;
    }
}

if (deleteNbBtn) {
    deleteNbBtn.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý ngày NB.'); return; }
        if (!manageNbDateInput.value) { await showCustomAlert('Vui lòng chọn ngày NB!'); return; }
        const ds = manageNbDateInput.value;
        if (!isNbDay(ds)) { await showCustomAlert('Ngày này không phải NB'); return; }
        if (!await removeManagedDay('NB', ds)) return;
        await showCustomAlert('✅ Đã xóa NB ' + formatDisplayDate(ds));
        renderCalendar();
        if (selectedDate === ds) loadTasks(ds);
    };
}

if (changeNbBtn) {
    changeNbBtn.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý ngày NB.'); return; }
        if (!manageNbDateInput.value) { await showCustomAlert('Vui lòng chọn ngày NB cần đổi!'); return; }
        const oldDate = manageNbDateInput.value;
        if (!isNbDay(oldDate)) { await showCustomAlert('Ngày này không phải NB'); return; }
        const newDate = prompt('Nhập ngày mới (YYYY-MM-DD):')?.trim();
        if (!newDate) return;
        if (!await moveManagedDay('NB', oldDate, newDate)) return;
        await showCustomAlert('🔄 Đã đổi NB từ ' + formatDisplayDate(oldDate) + ' sang ' + formatDisplayDate(newDate));
        renderCalendar();
        if (selectedDate === oldDate || selectedDate === newDate) loadTasks(selectedDate);
    };
}

// NL management handlers
const manageNlDateInput = document.getElementById('manageNlDate');
const deleteNlBtn = document.getElementById('deleteNlBtn');
const changeNlBtn = document.getElementById('changeNlBtn');

if (deleteNlBtn) {
    deleteNlBtn.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý ngày NL.'); return; }
        if (!manageNlDateInput.value) { await showCustomAlert('Vui lòng chọn ngày NL!'); return; }
        const ds = manageNlDateInput.value;
        if (!isNlDay(ds)) { await showCustomAlert('Ngày này không phải NL'); return; }
        if (!await removeManagedDay('NL', ds)) return;
        await showCustomAlert('✅ Đã xóa NL ' + formatDisplayDate(ds));
        renderCalendar();
        if (selectedDate === ds) loadTasks(ds);
    };
}

if (changeNlBtn) {
    changeNlBtn.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý ngày NL.'); return; }
        if (!manageNlDateInput.value) { await showCustomAlert('Vui lòng chọn ngày NL cần đổi!'); return; }
        const oldDate = manageNlDateInput.value;
        if (!isNlDay(oldDate)) { await showCustomAlert('Ngày này không phải NL'); return; }
        const newDate = prompt('Nhập ngày mới (YYYY-MM-DD):')?.trim();
        if (!newDate) return;
        if (!await moveManagedDay('NL', oldDate, newDate)) return;
        await showCustomAlert('🔄 Đã đổi NL từ ' + formatDisplayDate(oldDate) + ' sang ' + formatDisplayDate(newDate));
        renderCalendar();
        if (selectedDate === oldDate || selectedDate === newDate) loadTasks(selectedDate);
    };
}

// TL management handlers
const manageTlDateInput = document.getElementById('manageTlDate');
const deleteTlBtn = document.getElementById('deleteTlBtn');
const changeTlBtn = document.getElementById('changeTlBtn');

if (deleteTlBtn) {
    deleteTlBtn.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý ngày TL.'); return; }
        if (!manageTlDateInput.value) { await showCustomAlert('Vui lòng chọn ngày TL!'); return; }
        const ds = manageTlDateInput.value;
        if (!isTlDay(ds)) { await showCustomAlert('Ngày này không phải TL'); return; }
        if (!await removeManagedDay('TL', ds)) return;
        await showCustomAlert('✅ Đã xóa TL ' + formatDisplayDate(ds));
        renderCalendar();
        if (selectedDate === ds) loadTasks(ds);
    };
}

if (changeTlBtn) {
    changeTlBtn.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý ngày TL.'); return; }
        if (!manageTlDateInput.value) { await showCustomAlert('Vui lòng chọn ngày TL cần đổi!'); return; }
        const oldDate = manageTlDateInput.value;
        if (!isTlDay(oldDate)) { await showCustomAlert('Ngày này không phải TL'); return; }
        const newDate = prompt('Nhập ngày mới (YYYY-MM-DD):')?.trim();
        if (!newDate) return;
        if (!await moveManagedDay('TL', oldDate, newDate)) return;
        await showCustomAlert('🔄 Đã đổi TL từ ' + formatDisplayDate(oldDate) + ' sang ' + formatDisplayDate(newDate));
        renderCalendar();
        if (selectedDate === oldDate || selectedDate === newDate) loadTasks(selectedDate);
    };
}

const manageTetDateInput = document.getElementById('manageTetDate');
const addTetBtn = document.getElementById('addTetBtn');
const deleteTetBtn = document.getElementById('deleteTetBtn');
const changeTetBtn = document.getElementById('changeTetBtn');

if (addTetBtn) {
    addTetBtn.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý ngày Tết.'); return; }
        const ds = manageTetDateInput?.value;
        if (!ds) { await showCustomAlert('Vui lòng chọn ngày Tết!'); return; }
        if (isNbDay(ds) || isNlDay(ds) || isTlDay(ds)) {
            await showCustomAlert('Ngày này đã được đánh dấu NB/NL/TL. Vui lòng chọn ngày khác.');
            return;
        }
        const [year, month, day] = ds.split('-');
        try {
            await set(tetRef(year, month, day), true);
            tetDays[ds] = true;
            await showCustomAlert('🧧 Đã thêm ngày Tết ' + formatDisplayDate(ds));
            renderCalendar();
            if (selectedDate === ds) loadTasks(ds);
        } catch (e) {
            console.error('Lỗi lưu ngày Tết:', e);
            await showCustomAlert('❌ Không thể lưu ngày Tết.');
        }
    };
}

if (deleteTetBtn) {
    deleteTetBtn.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý ngày Tết.'); return; }
        const ds = manageTetDateInput?.value;
        if (!ds) { await showCustomAlert('Vui lòng chọn ngày Tết cần xóa!'); return; }
        if (!isTetDay(ds)) { await showCustomAlert('Ngày này không phải Tết'); return; }
        if (!await removeManagedDay('TẾT', ds)) return;
        await showCustomAlert('✅ Đã xóa ngày Tết ' + formatDisplayDate(ds));
        renderCalendar();
        if (selectedDate === ds) loadTasks(ds);
    };
}

if (changeTetBtn) {
    changeTetBtn.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý ngày Tết.'); return; }
        const oldDate = manageTetDateInput?.value;
        if (!oldDate) { await showCustomAlert('Vui lòng chọn ngày Tết cần đổi!'); return; }
        if (!isTetDay(oldDate)) { await showCustomAlert('Ngày này không phải Tết'); return; }
        const newDate = prompt('Nhập ngày Tết mới (YYYY-MM-DD):')?.trim();
        if (!newDate) return;
        if (!await moveManagedDay('TẾT', oldDate, newDate)) return;
        await showCustomAlert('🔄 Đã đổi ngày Tết từ ' + formatDisplayDate(oldDate) + ' sang ' + formatDisplayDate(newDate));
        renderCalendar();
        if (selectedDate === oldDate || selectedDate === newDate) loadTasks(selectedDate);
    };
}

let editingScheduleId = null;
let editingScheduleDate = null;
let editingScheduleCreatedAt = null;
let editingScheduleData = null;
let scheduleLoadToken = 0;
let activeScheduleType = 'storeVisit';
let nbItEmployees = [];
let nbItEntries = [];
let nbItLoadToken = 0;
let nbItBulkSelectionMode = false;
const nbItSelectedCells = new Map();

function nbItEmployeeOrder(employee) {
    const name = normalizeEmployeeText(employee.name || '');
    const preferredNames = [
        'nguyen tien hai',
        'phan van thanh',
        'ho viet hung',
        'tran thanh hoa',
        'pham minh khanh'
    ];
    const index = preferredNames.indexOf(name);
    return index < 0 ? preferredNames.length : index;
}

function updateNbItSelectionControls() {
    const count = nbItSelectedCells.size;
    const fullModeLabel = nbItBulkSelectionMode ? 'Đang chọn ngày (bấm để kết thúc)' : 'Chọn nhiều ngày NB';
    nbItSelectionModeBtn.setAttribute('aria-pressed', String(nbItBulkSelectionMode));
    nbItSelectionModeBtn.setAttribute('aria-label', fullModeLabel);
    nbItSelectionModeBtn.querySelector('.nb-it-desktop-label').textContent = fullModeLabel;
    nbItSelectionModeBtn.querySelector('.nb-it-mobile-label').textContent = nbItBulkSelectionMode ? 'Đang chọn' : 'Chọn nhiều ngày';
    const fullCountLabel = count ? `Đã chọn ${count} ô` : (nbItBulkSelectionMode ? 'Chọn các ngày cần nghỉ bù' : 'Chưa chọn ngày');
    const mobileCountLabel = count ? `Đã chọn ${count}` : (nbItBulkSelectionMode ? 'Chọn ngày' : 'Chưa chọn');
    nbItSelectionCount.setAttribute('aria-label', fullCountLabel);
    nbItSelectionCount.querySelector('.nb-it-desktop-label').textContent = fullCountLabel;
    nbItSelectionCount.querySelector('.nb-it-mobile-label').textContent = mobileCountLabel;
    nbItClearSelectionBtn.hidden = count === 0;
    nbItSaveSelectionBtn.disabled = count === 0;
}

function getSelectedNbItEmployeeKeys() {
    return [...nbItEmployeePicker.querySelectorAll('input:checked')].map(input => input.value);
}

function renderNbItEmployeePicker(selectedKeys = [], allowMultiple = nbItKindInput.value === 'HD') {
    const selected = new Set(selectedKeys);
    const choices = nbItEmployees.map(employee => {
        const label = document.createElement('label');
        label.className = 'nb-it-employee-choice';
        const input = document.createElement('input');
        input.type = allowMultiple ? 'checkbox' : 'radio';
        input.name = 'nbItEmployeeSelection';
        input.value = employee.key;
        input.checked = selected.has(employee.key);
        const name = document.createElement('span');
        name.textContent = `${employee.code || '—'} · ${employee.name || 'Chưa có tên'}`;
        label.append(input, name);
        return label;
    });
    nbItEmployeePicker.replaceChildren(...choices);
    nbItEmployeePicker.dataset.multiple = String(allowMultiple);
    nbItEmployeePicker.setAttribute('aria-label', allowMultiple
        ? 'Chọn một hoặc nhiều nhân viên IT'
        : 'Chọn một nhân viên IT');
    nbItEmployeeHint.hidden = !allowMultiple;
}

function getNbItHdGroupEntries(entry, entries = nbItEntries) {
    if (!entry || entry.kind !== 'HD') return entry ? [entry] : [];
    const label = String(entry.label || 'HD').trim().toLocaleUpperCase();
    const endDate = entry.endDate || entry.startDate;
    return entries.filter(candidate =>
        candidate.kind === 'HD' &&
        String(candidate.label || 'HD').trim().toLocaleUpperCase() === label &&
        candidate.startDate === entry.startDate &&
        (candidate.endDate || candidate.startDate) === endDate
    );
}

function toggleNbItCellSelection(cell) {
    if (!nbItBulkSelectionMode || !(cell instanceof HTMLTableCellElement)) return;
    const entries = nbItEntries.filter(entry =>
        entry.employeeKey === cell.dataset.employeeKey &&
        entry.startDate <= cell.dataset.date &&
        (entry.endDate || entry.startDate) >= cell.dataset.date
    );
    if (entries.length) {
        nbItSelectionCount.textContent = `Ô ${cell.dataset.date} đã có lịch, không thể chọn.`;
        return;
    }
    const key = `${cell.dataset.employeeKey}|${cell.dataset.date}`;
    if (nbItSelectedCells.has(key)) nbItSelectedCells.delete(key);
    else nbItSelectedCells.set(key, {
        employeeKey: cell.dataset.employeeKey,
        date: cell.dataset.date
    });
    renderNbItCalendar();
    updateNbItSelectionControls();
}

function getNbItMergedHdGroups(employees, entries, year, monthIndex) {
    const monthStart = `${year}-${String(monthIndex + 1).padStart(2, '0')}-01`;
    const monthEnd = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(new Date(year, monthIndex + 1, 0).getDate()).padStart(2, '0')}`;
    const employeeIndexByKey = new Map(employees.map((employee, index) => [employee.key, index]));
    const entriesBySchedule = new Map();

    entries.forEach(entry => {
        if (entry.kind !== 'HD' || entry.startDate > monthEnd || (entry.endDate || entry.startDate) < monthStart) return;
        const label = String(entry.label || 'HD').trim();
        const endDate = entry.endDate || entry.startDate;
        const scheduleKey = `${label.toLocaleUpperCase()}|${entry.startDate}|${endDate}`;
        const employeeIndex = employeeIndexByKey.get(entry.employeeKey);
        if (employeeIndex === undefined) return;
        const employeesForSchedule = entriesBySchedule.get(scheduleKey) || new Map();
        employeesForSchedule.set(employeeIndex, entry);
        entriesBySchedule.set(scheduleKey, employeesForSchedule);
    });

    const mergedGroups = [];
    entriesBySchedule.forEach((employeesForSchedule, scheduleKey) => {
        const employeeIndexes = [...employeesForSchedule.keys()].sort((first, second) => first - second);
        let runStart = 0;
        while (runStart < employeeIndexes.length) {
            let runEnd = runStart;
            while (runEnd + 1 < employeeIndexes.length &&
                employeeIndexes[runEnd + 1] === employeeIndexes[runEnd] + 1) {
                runEnd += 1;
            }
            if (runEnd > runStart) {
                const firstEmployeeIndex = employeeIndexes[runStart];
                const lastEmployeeIndex = employeeIndexes[runEnd];
                const entry = employeesForSchedule.get(firstEmployeeIndex);
                const clippedStart = entry.startDate < monthStart ? monthStart : entry.startDate;
                const clippedEnd = (entry.endDate || entry.startDate) > monthEnd
                    ? monthEnd
                    : entry.endDate || entry.startDate;
                const groupEmployees = employeeIndexes.slice(runStart, runEnd + 1).map(index => employees[index]);
                const groupEmployeeKeys = new Set(groupEmployees.map(employee => employee.key));
                const hasOverlappingSchedule = entries.some(candidate => {
                    const candidateEndDate = candidate.endDate || candidate.startDate;
                    const sameHdGroup = candidate.kind === 'HD' &&
                        `${String(candidate.label || 'HD').trim().toLocaleUpperCase()}|${candidate.startDate}|${candidateEndDate}` === scheduleKey;
                    return !sameHdGroup &&
                        groupEmployeeKeys.has(candidate.employeeKey) &&
                        candidate.startDate <= clippedEnd &&
                        candidateEndDate >= clippedStart;
                });
                if (!hasOverlappingSchedule) mergedGroups.push({
                    firstEmployeeIndex,
                    lastEmployeeIndex,
                    firstDay: Number(clippedStart.slice(8, 10)),
                    lastDay: Number(clippedEnd.slice(8, 10)),
                    entry,
                    employees: groupEmployees
                });
            }
            runStart = runEnd + 1;
        }
    });
    return mergedGroups;
}

function isItEmployee(employee) {
    const details = normalizeEmployeeText([
        employee.department,
        employee.position,
        employee.positionDetail
    ].join(' '));
    return /(^|[^a-z0-9])(it|cntt)(?=$|[^a-z0-9])|cong nghe thong tin/.test(details);
}

function resetNbItEntryForm() {
    nbItEntryForm.reset();
    nbItEntryIdInput.value = '';
    renderNbItEmployeePicker();
    const month = new Date().getMonth() + 1;
    const lastDay = new Date(Number(nbItYearInput.value), month, 0).getDate();
    const day = Math.min(new Date().getDate(), lastDay);
    nbItStartDateInput.value = `${nbItYearInput.value}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    nbItEndDateInput.value = nbItStartDateInput.value;
    nbItKindInput.value = 'NB';
    nbItLabelInput.value = '';
    nbItSaveBtn.textContent = 'Lưu lịch';
    nbItDeleteBtn.hidden = true;
    updateNbItSelectionControls();
}

function closeNbItEntryModal(restoreFocus = true) {
    nbItEntryModal.classList.remove('show');
    nbItEntryModal.setAttribute('aria-hidden', 'true');
    nbItEntryForm.hidden = true;
    resetNbItEntryForm();
    if (restoreFocus && nbItEntryReturnFocus?.isConnected) nbItEntryReturnFocus.focus();
    nbItEntryReturnFocus = null;
}

function renderNbItCalendar() {
    const year = Number(nbItYearInput.value);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
        nbItCalendar.replaceChildren();
        nbItScheduleCount.textContent = 'Vui lòng chọn năm từ 2000 đến 2100.';
        return;
    }
    nbItCalendar.replaceChildren();
    if (!nbItEmployees.length) {
        const empty = document.createElement('p');
        empty.className = 'nb-it-empty';
        empty.textContent = 'Chưa có nhân viên thuộc bộ phận IT trong danh sách nhân viên.';
        nbItCalendar.appendChild(empty);
    }

    const yearStart = `${year}-01-01`;
    const yearEnd = `${year}-12-31`;
    const yearEntries = nbItEntries.filter(entry =>
        entry.startDate <= yearEnd && (entry.endDate || entry.startDate) >= yearStart
    );
    const selectedMonth = nbItMonthFilter.value === 'all' ? null : Number(nbItMonthFilter.value) - 1;
    if (selectedMonth === null) {
        nbItScheduleCount.textContent = `${nbItEmployees.length} nhân viên IT · ${yearEntries.length} lịch trong năm ${year}`;
    } else {
        const monthStart = `${year}-${String(selectedMonth + 1).padStart(2, '0')}-01`;
        const monthEnd = `${year}-${String(selectedMonth + 1).padStart(2, '0')}-${String(new Date(year, selectedMonth + 1, 0).getDate()).padStart(2, '0')}`;
        const monthEntries = yearEntries.filter(entry =>
            entry.startDate <= monthEnd && (entry.endDate || entry.startDate) >= monthStart
        );
        nbItScheduleCount.textContent = `${nbItEmployees.length} nhân viên IT · ${monthEntries.length} lịch trong tháng ${selectedMonth + 1}/${year}`;
    }
    const weekDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const hdColors = ['#c6d9f0', '#d9c7df', '#f4e2c7', '#d5e6d1', '#ffe49a', '#d4e6eb'];
    const getHdColor = entry => {
        let hash = 0;
        for (const character of String(entry.label || 'HD').trim().toLocaleUpperCase()) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
        return hdColors[hash % hdColors.length];
    };

    const firstMonth = selectedMonth === null ? 0 : selectedMonth;
    const lastMonth = selectedMonth === null ? 11 : selectedMonth;
    for (let monthIndex = firstMonth; monthIndex <= lastMonth; monthIndex += 1) {
        const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
        const month = document.createElement('section');
        month.className = 'nb-it-month';
        const title = document.createElement('h3');
        title.className = 'nb-it-month-title';
        title.textContent = `THÁNG ${monthIndex + 1}`;
        month.appendChild(title);

        const table = document.createElement('table');
        table.className = 'nb-it-month-table';
        table.setAttribute('aria-label', `Lịch NB - IT tháng ${monthIndex + 1} năm ${year}`);
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        const addStaffHeader = (text, className) => {
            const cell = document.createElement('th');
            cell.scope = 'col';
            cell.className = className;
            cell.textContent = text;
            headerRow.appendChild(cell);
        };
        addStaffHeader('MÃ NV', 'nb-it-code-column');
        addStaffHeader('HỌ VÀ TÊN', 'nb-it-name-column');
        for (let day = 1; day <= 31; day += 1) {
            const dayHeader = document.createElement('th');
            dayHeader.scope = 'col';
            if (day <= daysInMonth) {
                const weekday = new Date(year, monthIndex, day).getDay();
                const solarLabel = document.createElement('span');
                solarLabel.className = 'nb-it-solar-date';
                solarLabel.textContent = String(day);
                const weekdayLabel = document.createElement('span');
                weekdayLabel.className = 'nb-it-weekday';
                weekdayLabel.textContent = weekDays[weekday];
                const lunarDate = convertSolarToLunar(day, monthIndex + 1, year);
                const lunarLabel = document.createElement('span');
                lunarLabel.className = 'nb-it-lunar-date';
                lunarLabel.textContent = lunarDate.day === 1
                    ? `${lunarDate.day}/${lunarDate.month}${lunarDate.isLeapMonth ? '*' : ''}`
                    : String(lunarDate.day);
                dayHeader.append(solarLabel, weekdayLabel, lunarLabel);
                dayHeader.title = `Dương lịch: ${day}/${monthIndex + 1}/${year} · Thứ: ${weekDays[weekday]} · Âm lịch: ${lunarDate.day}/${lunarDate.month}/${lunarDate.year}${lunarDate.isLeapMonth ? ' (tháng nhuận)' : ''}`;
                if (isLunarTetPeriod(day, monthIndex + 1, year)) {
                    dayHeader.classList.add('nb-it-lunar-new-year', 'nb-it-lunar-tet-period');
                    dayHeader.title = `TẾT NGUYÊN ĐÁN - Dương lịch: ${day}/${monthIndex + 1}/${year} · Âm lịch: ${lunarDate.day}/${lunarDate.month}/${lunarDate.year}`;
                }
            } else {
                dayHeader.setAttribute('aria-hidden', 'true');
            }
            headerRow.appendChild(dayHeader);
        }
        thead.appendChild(headerRow);
        table.appendChild(thead);

        const tbody = document.createElement('tbody');
        const mergedGroups = getNbItMergedHdGroups(nbItEmployees, yearEntries, year, monthIndex);
        const mergedGroupStarts = new Map();
        const mergedGroupCoveredCells = new Set();
        mergedGroups.forEach(group => {
            mergedGroupStarts.set(`${group.firstEmployeeIndex}|${group.firstDay}`, group);
            for (let employeeIndex = group.firstEmployeeIndex; employeeIndex <= group.lastEmployeeIndex; employeeIndex += 1) {
                for (let day = group.firstDay; day <= group.lastDay; day += 1) {
                    if (employeeIndex !== group.firstEmployeeIndex || day !== group.firstDay) {
                        mergedGroupCoveredCells.add(`${employeeIndex}|${day}`);
                    }
                }
            }
        });
        nbItEmployees.forEach((employee, employeeIndex) => {
            const row = document.createElement('tr');
            const codeCell = document.createElement('td');
            codeCell.className = 'nb-it-code-column';
            codeCell.textContent = employee.code || '—';
            const nameCell = document.createElement('td');
            nameCell.className = 'nb-it-name-column';
            nameCell.textContent = employee.name || '—';
            row.append(codeCell, nameCell);
            for (let day = 1; day <= 31; day += 1) {
                const cell = document.createElement('td');
                if (day > daysInMonth) {
                    cell.setAttribute('aria-hidden', 'true');
                    row.appendChild(cell);
                    continue;
                }
                const mergeKey = `${employeeIndex}|${day}`;
                const mergedGroup = mergedGroupStarts.get(mergeKey);
                if (mergedGroup) {
                    const firstDate = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    cell.classList.add('nb-it-event-cell', 'nb-it-merged-hd-cell');
                    cell.rowSpan = mergedGroup.lastEmployeeIndex - mergedGroup.firstEmployeeIndex + 1;
                    cell.colSpan = mergedGroup.lastDay - mergedGroup.firstDay + 1;
                    cell.dataset.employeeKey = employee.key;
                    cell.dataset.date = firstDate;
                    cell.tabIndex = 0;
                    const names = mergedGroup.employees.map(item => item.name || item.code).join(', ');
                    cell.setAttribute('aria-label', `${mergedGroup.entry.label || 'HD'}, ${names}, ${firstDate} đến ${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(mergedGroup.lastDay).padStart(2, '0')}`);
                    const chip = document.createElement('button');
                    chip.type = 'button';
                    chip.className = 'nb-it-entry-chip';
                    chip.dataset.entryId = mergedGroup.entry.id;
                    chip.dataset.kind = 'HD';
                    chip.title = `${mergedGroup.entry.label || 'HD'} · ${names} · ${mergedGroup.entry.startDate}${mergedGroup.entry.endDate !== mergedGroup.entry.startDate ? ` đến ${mergedGroup.entry.endDate}` : ''}`;
                    chip.setAttribute('aria-label', `Sửa ${chip.title}`);
                    chip.style.setProperty('--nb-it-hd-color', getHdColor(mergedGroup.entry));
                    chip.textContent = mergedGroup.entry.label || 'HD';
                    cell.appendChild(chip);
                    row.appendChild(cell);
                    continue;
                }
                if (mergedGroupCoveredCells.has(mergeKey)) continue;
                const date = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                cell.dataset.employeeKey = employee.key;
                cell.dataset.date = date;
                cell.tabIndex = 0;
                if (nbItSelectedCells.has(`${employee.key}|${date}`)) cell.classList.add('nb-it-cell-selected');
                const entries = yearEntries.filter(entry =>
                    entry.employeeKey === employee.key &&
                    entry.startDate <= date &&
                    (entry.endDate || entry.startDate) >= date
                );
                cell.setAttribute('aria-label', `${employee.name || employee.code}, ${date}${entries.length ? `, ${entries.map(entry => entry.label || entry.kind).join(', ')}` : ', trống. Gõ NB để thêm nghỉ bù'}`);
                if (entries.length) {
                    cell.classList.add('nb-it-event-cell');
                    entries.forEach(entry => {
                        const chip = document.createElement('button');
                        const kind = ['NB', 'NL', 'NP', 'TC', 'TL', 'HD'].includes(entry.kind) ? entry.kind : 'HD';
                        const label = String(entry.label || kind).trim() || kind;
                        chip.type = 'button';
                        chip.className = 'nb-it-entry-chip';
                        chip.dataset.entryId = entry.id;
                        chip.dataset.kind = kind;
                        chip.title = `${label} · ${employee.name} · ${entry.startDate}${entry.endDate !== entry.startDate ? ` đến ${entry.endDate}` : ''}`;
                        chip.setAttribute('aria-label', `Sửa ${chip.title}`);
                        if (kind === 'HD') chip.style.setProperty('--nb-it-hd-color', getHdColor(entry));
                        chip.textContent = entry.startDate === date || date.endsWith('-01') ? label : '';
                        cell.appendChild(chip);
                    });
                } else {
                    const addButton = document.createElement('button');
                    addButton.type = 'button';
                    addButton.className = 'nb-it-cell-add';
                    addButton.dataset.employeeKey = employee.key;
                    addButton.dataset.date = date;
                    addButton.setAttribute('aria-label', `Thêm lịch cho ${employee.name} ngày ${date}`);
                    addButton.textContent = '＋';
                    cell.appendChild(addButton);
                }
                row.appendChild(cell);
            }
            tbody.appendChild(row);
        });
        table.appendChild(tbody);
        month.appendChild(table);
        nbItCalendar.appendChild(month);
    }
}

async function exportNbItSchedule() {
    if (!isAdmin()) throw new Error('Bạn không có quyền xuất lịch NB - IT.');
    if (typeof ExcelJS === 'undefined') throw new Error('Không tải được thư viện tạo file Excel. Vui lòng tải lại trang.');

    const year = Number(nbItYearInput.value);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
        throw new Error('Vui lòng chọn năm từ 2000 đến 2100 trước khi xuất.');
    }
    if (nbItScheduleCount.textContent.includes('Đang tải lịch')) {
        throw new Error('Lịch đang tải. Vui lòng đợi tải xong rồi xuất lại.');
    }

    const selectedMonth = nbItMonthFilter.value === 'all' ? null : Number(nbItMonthFilter.value) - 1;
    const months = selectedMonth === null ? Array.from({ length: 12 }, (_, index) => index) : [selectedMonth];
    const rangeStart = selectedMonth === null
        ? `${year}-01-01`
        : `${year}-${String(selectedMonth + 1).padStart(2, '0')}-01`;
    const rangeEnd = selectedMonth === null
        ? `${year}-12-31`
        : `${year}-${String(selectedMonth + 1).padStart(2, '0')}-${String(new Date(year, selectedMonth + 1, 0).getDate()).padStart(2, '0')}`;
    const entries = nbItEntries.filter(entry =>
        entry.startDate <= rangeEnd && (entry.endDate || entry.startDate) >= rangeStart
    );
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'LỊCH NB - IT';
    workbook.created = new Date();

    const kindColors = {
        NB: 'FFF31318',
        TC: 'FF20DF21',
        TL: 'FFE600E6',
        HD: 'FFC6D9F0',
        NL: 'FFFDE68A',
        NP: 'FFC4B5FD'
    };
    const border = {
        top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
    };
    const detailRows = [];

    months.forEach(monthIndex => {
        const monthNumber = monthIndex + 1;
        const daysInMonth = new Date(year, monthNumber, 0).getDate();
        const monthStart = `${year}-${String(monthNumber).padStart(2, '0')}-01`;
        const monthEnd = `${year}-${String(monthNumber).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;
        const worksheet = workbook.addWorksheet(`Tháng ${String(monthNumber).padStart(2, '0')}`);
        const lastColumn = daysInMonth + 2;

        worksheet.mergeCells(1, 1, 1, lastColumn);
        const title = worksheet.getCell(1, 1);
        title.value = `THÁNG ${monthNumber}`;
        title.font = { bold: true, size: 16, color: { argb: 'FF172B43' } };
        title.alignment = { vertical: 'middle' };
        title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
        worksheet.getRow(1).height = 28;

        const headerRow = worksheet.addRow(['MÃ NV', 'HỌ VÀ TÊN', ...Array.from({ length: daysInMonth }, (_, day) => day + 1)]);
        const weekdayRow = worksheet.addRow(['', '', ...Array.from({ length: daysInMonth }, (_, day) =>
            ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(year, monthIndex, day + 1).getDay()]
        )]);
        const lunarRow = worksheet.addRow(['', '', ...Array.from({ length: daysInMonth }, (_, day) => {
            const lunar = convertSolarToLunar(day + 1, monthNumber, year);
            return lunar.day === 1
                ? `${lunar.day}/${lunar.month}${lunar.isLeapMonth ? '*' : ''}`
                : lunar.day;
        })]);

        [headerRow, weekdayRow, lunarRow].forEach(row => {
            row.eachCell({ includeEmpty: true }, cell => {
                cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
                cell.border = border;
            });
        });
        headerRow.height = 24;
        weekdayRow.height = 20;
        lunarRow.height = 20;
        headerRow.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8BD04F' } };
        headerRow.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF8BD04F' } };
        for (let column = 3; column <= lastColumn; column += 1) {
            headerRow.getCell(column).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5AD16' } };
            weekdayRow.getCell(column).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5AD16' } };
            lunarRow.getCell(column).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF7E6' } };
        }
        worksheet.getColumn(1).width = 15;
        worksheet.getColumn(2).width = 28;
        for (let column = 3; column <= lastColumn; column += 1) worksheet.getColumn(column).width = 8;
        worksheet.views = [{ state: 'frozen', xSplit: 2, ySplit: 4, topLeftCell: 'C5' }];

        nbItEmployees.forEach(employee => {
            const row = worksheet.addRow([employee.code || '—', employee.name || '—']);
            row.height = 28;
            row.getCell(1).font = { italic: true };
            row.getCell(2).alignment = { vertical: 'middle', wrapText: true };
            row.eachCell({ includeEmpty: true }, cell => { cell.border = border; });

            for (let day = 1; day <= daysInMonth; day += 1) {
                const date = `${year}-${String(monthNumber).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const dayEntries = entries.filter(entry =>
                    entry.employeeKey === employee.key &&
                    entry.startDate <= date &&
                    (entry.endDate || entry.startDate) >= date
                );
                const cell = row.getCell(day + 2);
                cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
                cell.border = border;
                if (!dayEntries.length) continue;

                const labels = dayEntries
                    .filter(entry => entry.startDate === date || day === 1)
                    .map(entry => String(entry.label || entry.kind).trim() || entry.kind);
                cell.value = [...new Set(labels)].join('\n');
                const kind = dayEntries[0].kind;
                if (kindColors[kind]) {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: kindColors[kind] } };
                }
                if (labels.length > 1) row.height = Math.max(row.height, 36);
            }
        });

        entries.filter(entry =>
            entry.startDate <= monthEnd && (entry.endDate || entry.startDate) >= monthStart
        ).forEach(entry => {
            const employee = nbItEmployees.find(item => item.key === entry.employeeKey);
            detailRows.push([
                employee?.code || entry.employeeCode || '',
                employee?.name || entry.employeeName || '',
                entry.kind,
                entry.label || entry.kind,
                entry.startDate > monthStart ? entry.startDate : monthStart,
                (entry.endDate || entry.startDate) < monthEnd ? entry.endDate || entry.startDate : monthEnd
            ]);
        });
    });

    const detailsWorksheet = workbook.addWorksheet('Chi tiết');
    const detailHeaders = ['MÃ NV', 'HỌ VÀ TÊN', 'LOẠI', 'NỘI DUNG', 'TỪ NGÀY', 'ĐẾN NGÀY'];
    detailHeaders.forEach((header, index) => {
        const cell = detailsWorksheet.getCell(1, index + 1);
        cell.value = header;
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF315B83' } };
        cell.alignment = { vertical: 'middle' };
        cell.border = border;
    });
    detailRows.forEach(values => {
        const row = detailsWorksheet.addRow(values);
        row.eachCell({ includeEmpty: true }, cell => {
            cell.alignment = { vertical: 'middle', wrapText: true };
            cell.border = border;
        });
    });
    detailsWorksheet.columns = [{ width: 15 }, { width: 28 }, { width: 12 }, { width: 24 }, { width: 14 }, { width: 14 }];
    detailsWorksheet.autoFilter = { from: 'A1', to: `F${Math.max(1, detailRows.length + 1)}` };
    detailsWorksheet.views = [{ state: 'frozen', ySplit: 1, topLeftCell: 'A2' }];

    const periodName = selectedMonth === null
        ? 'ca-nam'
        : `thang-${String(selectedMonth + 1).padStart(2, '0')}`;
    await downloadTaskWorkbook(workbook, `lich-nb-it_${year}_${periodName}.xlsx`);
}

function nbItExcelCellText(worksheet, rowIndex, columnIndex) {
    const cell = worksheet[XLSX.utils.encode_cell({ r: rowIndex, c: columnIndex })];
    if (!cell) return '';
    if (typeof cell.v === 'string' || typeof cell.v === 'number') return String(cell.v).trim();
    return String(cell.w || XLSX.utils.format_cell(cell) || '').trim();
}

function nbItExcelDayHeader(worksheet, rowIndex, columnIndex, month) {
    const cell = worksheet[XLSX.utils.encode_cell({ r: rowIndex, c: columnIndex })];
    if (!cell) return null;

    if (cell.v instanceof Date) {
        const day = cell.v.getDate();
        return cell.v.getMonth() + 1 === month && day >= 1 && day <= 31 ? day : null;
    }

    if (typeof cell.v === 'number') {
        if (Number.isInteger(cell.v) && cell.v >= 1 && cell.v <= 31) return cell.v;
        const date = XLSX.SSF.parse_date_code(cell.v);
        return date && date.m === month && date.d >= 1 && date.d <= 31 ? date.d : null;
    }

    const text = String(cell.w || cell.v || '').trim();
    const day = text.match(/^\d{1,2}$/);
    if (day) {
        const value = Number(day[0]);
        return value >= 1 && value <= 31 ? value : null;
    }
    return null;
}

function parseNbItExcelWorkbook(workbook, year, employees) {
    const employeesByCode = new Map();
    employees.forEach(employee => {
        const code = String(employee.code || '').replace(/\s+/g, '').toUpperCase();
        if (!code) return;
        const matches = employeesByCode.get(code) || [];
        matches.push(employee);
        employeesByCode.set(code, matches);
    });

    const entries = new Map();
    let unknownEmployeeRows = 0;
    let duplicateFileCells = 0;
    let conflictingFileCells = 0;
    const fileConflicts = [];
    let monthSections = 0;
    let duplicateMonthSections = 0;
    let skippedDuplicateMonthSections = 0;
    let matchedEmployeeRows = 0;
    const importedYears = new Set();
    const importedPeriods = new Set();
    const periodSources = new Map();
    const sheetMetadata = workbook.Workbook?.Sheets || [];
    const activeTab = workbook.Workbook?.Views?.[0]?.activeTab;
    const visibleSheetNames = workbook.SheetNames.filter((sheetName, index) =>
        !sheetMetadata[index] || Number(sheetMetadata[index].Hidden || 0) === 0
    );
    const activeSheetName = Number.isInteger(activeTab) ? workbook.SheetNames[activeTab] : null;
    const orderedSheetNames = activeSheetName && visibleSheetNames.includes(activeSheetName)
        ? [activeSheetName, ...visibleSheetNames.filter(sheetName => sheetName !== activeSheetName)]
        : visibleSheetNames;
    const addEntry = (employee, employeeName, marker, kind, startDate, endDate) => {
        const candidate = {
            employeeKey: employee.key,
            employeeCode: String(employee.code || ''),
            employeeName: String(employee.name || employeeName),
            kind,
            label: marker.slice(0, 30) || kind,
            startDate,
            endDate
        };
        const overlapsExisting = [...entries.values()].filter(entry =>
            entry.employeeKey === employee.key &&
            entry.startDate <= endDate &&
            (entry.endDate || entry.startDate) >= startDate
        );
        if (overlapsExisting.length) {
            const isExactDuplicate = overlapsExisting.every(entry =>
                entry.kind === candidate.kind &&
                entry.label === candidate.label &&
                entry.startDate === candidate.startDate &&
                (entry.endDate || entry.startDate) === candidate.endDate
            );
            if (isExactDuplicate) {
                duplicateFileCells += 1;
                return;
            }
            conflictingFileCells += 1;
            if (fileConflicts.length < 10) {
                fileConflicts.push({
                    employeeCode: candidate.employeeCode,
                    startDate: candidate.startDate,
                    endDate: candidate.endDate,
                    incomingLabel: candidate.label,
                    existing: overlapsExisting.map(entry => ({
                        startDate: entry.startDate,
                        endDate: entry.endDate || entry.startDate,
                        label: entry.label || entry.kind
                    }))
                });
            }
            return;
        }
        entries.set(`${employee.key}|${startDate}`, candidate);
    };
    orderedSheetNames.forEach(sheetName => {
        const worksheet = workbook.Sheets[sheetName];
        if (!worksheet || !worksheet['!ref']) return;
        const sheetYearMatch = String(sheetName).match(/(?:^|[^0-9])(20\d{2})(?:$|[^0-9])/);
        const sheetYear = sheetYearMatch ? Number(sheetYearMatch[1]) : year;
        if (sheetYear < 2000 || sheetYear > 2100) return;
        const range = XLSX.utils.decode_range(worksheet['!ref']);
        const sections = [];
        for (let rowIndex = range.s.r; rowIndex <= range.e.r; rowIndex += 1) {
            for (let columnIndex = range.s.c; columnIndex <= Math.min(range.s.c + 1, range.e.c); columnIndex += 1) {
                const match = nbItExcelCellText(worksheet, rowIndex, columnIndex).match(/^THÁNG\s+(\d{1,2})$/i);
                if (match && Number(match[1]) >= 1 && Number(match[1]) <= 12) {
                    sections.push({ rowIndex, month: Number(match[1]) });
                    break;
                }
            }
        }

        sections.forEach((section, sectionIndex) => {
            const period = `${sheetYear}-${String(section.month).padStart(2, '0')}`;
            if (periodSources.has(period)) {
                duplicateMonthSections += 1;
                if (periodSources.get(period) !== sheetName) {
                    skippedDuplicateMonthSections += 1;
                    return;
                }
            } else {
                periodSources.set(period, sheetName);
            }
            monthSections += 1;
            importedYears.add(sheetYear);
            importedPeriods.add(period);
            const nextSectionRow = sections[sectionIndex + 1]?.rowIndex ?? range.e.r + 1;
            const dayHeaderRow = section.rowIndex + 1;
            const employeeStartRow = section.rowIndex + 4;
            const daysByColumn = new Map();
            for (let columnIndex = range.s.c + 2; columnIndex <= range.e.c; columnIndex += 1) {
                const dayValue = nbItExcelDayHeader(worksheet, dayHeaderRow, columnIndex, section.month);
                if (dayValue !== null) {
                    const date = `${sheetYear}-${String(section.month).padStart(2, '0')}-${String(dayValue).padStart(2, '0')}`;
                    if (isValidYmd(date)) daysByColumn.set(columnIndex, date);
                }
            }

            for (let rowIndex = employeeStartRow; rowIndex < nextSectionRow; rowIndex += 1) {
                const employeeCode = nbItExcelCellText(worksheet, rowIndex, range.s.c).replace(/\s+/g, '').toUpperCase();
                const employeeName = nbItExcelCellText(worksheet, rowIndex, range.s.c + 1);
                if (!employeeCode || !employeeName) continue;
                const employeeMatches = employeesByCode.get(employeeCode) || [];
                if (employeeMatches.length !== 1) {
                    unknownEmployeeRows += 1;
                    continue;
                }
                const employee = employeeMatches[0];
                matchedEmployeeRows += 1;

                const mergedDayColumns = new Set();
                (worksheet['!merges'] || [])
                    .filter(merge =>
                        merge.s.r >= employeeStartRow &&
                        merge.e.r < nextSectionRow &&
                        merge.s.r <= rowIndex &&
                        merge.e.r >= rowIndex &&
                        merge.s.c >= range.s.c + 2 &&
                        (merge.e.c > merge.s.c || merge.e.r > merge.s.r) &&
                        daysByColumn.has(merge.s.c)
                    )
                    .forEach(merge => {
                        const dates = [...daysByColumn.entries()]
                            .filter(([columnIndex]) => columnIndex >= merge.s.c && columnIndex <= merge.e.c)
                            .map(([, date]) => date);
                        for (let columnIndex = merge.s.c; columnIndex <= merge.e.c; columnIndex += 1) {
                            mergedDayColumns.add(columnIndex);
                        }
                        if (!dates.length) return;

                        const marker = nbItExcelCellText(worksheet, merge.s.r, merge.s.c);
                        const match = marker.match(/^(NB|NL|NP|TC|TL|H[ĐD])(?:\s*[-:]?\s*(.*))?$/i);
                        if (!match) return;
                        const kind = /^H[ĐD]$/i.test(match[1]) ? 'HD' : match[1].toUpperCase();
                        addEntry(employee, employeeName, marker, kind, dates[0], dates[dates.length - 1]);
                    });

                daysByColumn.forEach((date, columnIndex) => {
                    if (mergedDayColumns.has(columnIndex)) return;
                    const marker = nbItExcelCellText(worksheet, rowIndex, columnIndex);
                    const match = marker.match(/^(NB|NL|NP|TC|TL|H[ĐD])(?:\s*[-:]?\s*(.*))?$/i);
                    if (!match) return;
                    const kind = /^H[ĐD]$/i.test(match[1]) ? 'HD' : match[1].toUpperCase();
                    addEntry(employee, employeeName, marker, kind, date, date);
                });
            }
        });
    });

    return {
        entries: [...entries.values()],
        unknownEmployeeRows,
        duplicateFileCells,
        conflictingFileCells,
        fileConflicts,
        monthSections,
        duplicateMonthSections,
        skippedDuplicateMonthSections,
        ignoredHiddenSheets: workbook.SheetNames.length - visibleSheetNames.length,
        periods: [...importedPeriods].sort(),
        matchedEmployeeRows,
        years: [...importedYears].sort((first, second) => first - second)
    };
}

function nbItScheduleEntriesFromSnapshot(snapshot, employees = nbItEmployees) {
    const entries = [];
    if (!snapshot.exists()) return entries;
    const employeesByKey = new Map();
    const employeesByCode = new Map();
    const employeesByName = new Map();
    const addUniqueIndex = (index, key, employee) => {
        if (!key) return;
        if (index.has(key)) index.set(key, null);
        else index.set(key, employee);
    };
    employees.forEach(employee => {
        employeesByKey.set(employee.key, employee);
        addUniqueIndex(employeesByCode, String(employee.code || '').replace(/\s+/g, '').toUpperCase(), employee);
        addUniqueIndex(employeesByName, normalizeEmployeeText(employee.name || '').trim(), employee);
    });

    snapshot.forEach(child => {
        const entry = child.val();
        const endDate = entry?.endDate || entry?.startDate;
        if (!entry || typeof entry !== 'object' ||
            !isValidYmd(entry.startDate) || !isValidYmd(endDate) ||
            endDate < entry.startDate || !['NB', 'NL', 'NP', 'TC', 'TL', 'HD'].includes(entry.kind)) return;
        const code = String(entry.employeeCode || '').replace(/\s+/g, '').toUpperCase();
        const name = normalizeEmployeeText(entry.employeeName || '').trim();
        const employee = employeesByKey.get(entry.employeeKey) ||
            (code ? employeesByCode.get(code) : null) ||
            employeesByName.get(name);
        entries.push({
            ...entry,
            ...(employee ? {
                employeeKey: employee.key,
                employeeCode: String(employee.code || entry.employeeCode || ''),
                employeeName: String(employee.name || entry.employeeName || '')
            } : {}),
            id: child.key,
            endDate
        });
    });
    return entries;
}

function getNbItScheduleMonthRanges(periods) {
    return periods.map(period => {
        const [year, month] = period.split('-').map(Number);
        const startDate = `${period}-01`;
        const endDate = `${period}-${String(new Date(year, month, 0).getDate()).padStart(2, '0')}`;
        return { startDate, endDate };
    });
}

function subtractNbItSchedulePeriods(startDate, endDate, monthRanges) {
    const remaining = [];
    let segmentStart = startDate;
    const addDays = (date, amount) => {
        const result = new Date(`${date}T00:00:00Z`);
        result.setUTCDate(result.getUTCDate() + amount);
        return result.toISOString().slice(0, 10);
    };

    monthRanges.forEach(range => {
        if (range.endDate < segmentStart || range.startDate > endDate) return;
        if (range.startDate > segmentStart) {
            remaining.push({ startDate: segmentStart, endDate: addDays(range.startDate, -1) });
        }
        segmentStart = addDays(range.endDate < endDate ? range.endDate : endDate, 1);
    });
    if (segmentStart <= endDate) remaining.push({ startDate: segmentStart, endDate });
    return remaining;
}

async function importNbItExcelFile(file) {
    if (!isAdmin()) throw new Error('Bạn không có quyền nhập lịch NB - IT.');
    if (!file || !/\.(xlsx|xls)$/i.test(file.name)) throw new Error('Vui lòng chọn file Excel .xlsx hoặc .xls.');
    if (file.size > 10 * 1024 * 1024) throw new Error('File Excel không được vượt quá 10 MB.');
    if (typeof XLSX === 'undefined') throw new Error('Không tải được thư viện đọc Excel. Vui lòng tải lại trang.');

    const year = Number(nbItYearInput.value);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
        throw new Error('Vui lòng chọn năm từ 2000 đến 2100 trước khi nhập.');
    }
    const userId = getCurrentUserId();
    if (!userId) throw new Error('Không xác định được tài khoản đang đăng nhập.');

    const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const [employeesSnapshot, schedulesSnapshot] = await Promise.all([
        get(employeesRef()),
        get(nbItScheduleRef())
    ]);
    if (userId !== getCurrentUserId() || !isAdmin()) throw new Error('Tài khoản đã thay đổi. Vui lòng thử lại.');

    const employees = [];
    if (employeesSnapshot.exists()) {
        employeesSnapshot.forEach(child => {
            const employee = child.val();
            if (employee && typeof employee === 'object' && isItEmployee(employee)) {
                employees.push({ ...employee, key: child.key });
            }
        });
    }
    const parsed = parseNbItExcelWorkbook(workbook, year, employees);
    if (!parsed.monthSections) {
        throw new Error('Không tìm thấy khu vực tiêu đề THÁNG trong file. Hãy dùng đúng mẫu lịch NB - IT.');
    }
    if (!parsed.matchedEmployeeRows) {
        throw new Error(`Không tìm thấy dòng nhân viên khớp trong mẫu.${parsed.unknownEmployeeRows ? ` Không khớp ${parsed.unknownEmployeeRows} dòng mã nhân viên.` : ''}`);
    }
    if (parsed.conflictingFileCells) {
        const examples = parsed.fileConflicts.map(conflict => {
            const existing = conflict.existing
                .map(entry => `${entry.label} (${entry.startDate}${entry.endDate !== entry.startDate ? `–${entry.endDate}` : ''})`)
                .join(', ');
            return `${conflict.employeeCode}: ${conflict.incomingLabel} (${conflict.startDate}${conflict.endDate !== conflict.startDate ? `–${conflict.endDate}` : ''}) chồng lấn ${existing}`;
        }).join('; ');
        throw new Error(`File có ${parsed.conflictingFileCells} lịch chồng lấn nhưng nội dung khác nhau; chưa nhập để tránh làm sai lịch.${examples ? ` Ví dụ: ${examples}` : ''}`);
    }

    const existingEntries = nbItScheduleEntriesFromSnapshot(schedulesSnapshot, employees);
    const monthRanges = getNbItScheduleMonthRanges(parsed.periods);
    const replacedCount = existingEntries.filter(entry => monthRanges.some(range =>
        entry.startDate <= range.endDate && entry.endDate >= range.startDate
    )).length;

    const confirmed = await showCustomConfirm(
        `Tìm thấy ${parsed.entries.length} lịch hợp lệ trong ${parsed.periods.length} tháng (${parsed.monthSections} khu vực được chọn), áp dụng cho năm ${parsed.years.join(', ')}.<br>` +
        `Sẽ thay thế toàn bộ lịch trong ${parsed.periods.map(period => {
            const [year, month] = period.split('-');
            return `${month}/${year}`;
        }).join(', ')}; ảnh hưởng ${replacedCount} mục lịch đang có.` +
        '<br>Các lịch kéo dài ra ngoài những tháng này sẽ được giữ lại phần ngày còn lại.' +
        `${parsed.skippedDuplicateMonthSections ? `<br>Đã bỏ qua ${parsed.skippedDuplicateMonthSections} khu vực tháng trùng ở sheet khác, ưu tiên sheet đang mở.` : ''}` +
        `${parsed.ignoredHiddenSheets ? `<br>Đã bỏ qua ${parsed.ignoredHiddenSheets} sheet ẩn.` : ''}` +
        `${parsed.duplicateFileCells ? `<br>Đã gộp ${parsed.duplicateFileCells} lịch trùng hệt nhau trong file.` : ''}` +
        `${parsed.unknownEmployeeRows ? `<br>Không khớp ${parsed.unknownEmployeeRows} dòng mã nhân viên.` : ''}<br>` +
        'Tiếp tục nhập?'
    );
    if (!confirmed) return;

    if (userId !== getCurrentUserId() || !isAdmin()) throw new Error('Tài khoản đã thay đổi. Vui lòng thử lại.');
    const scheduleRef = nbItScheduleRef();
    const now = Date.now();
    const entriesToImport = parsed.entries.map(entry => {
        const id = push(scheduleRef).key;
        if (!id) throw new Error('Không thể tạo mã cho một lịch trong file.');
        return {
            id,
            value: { ...entry, createdAt: now, updatedAt: now }
        };
    });
    let replacedCountAfterConfirmation = 0;
    const transaction = await runTransaction(scheduleRef, current => {
        if (userId !== getCurrentUserId() || !isAdmin()) return;
        const schedules = current && typeof current === 'object' ? { ...current } : {};
        let changedCount = 0;
        Object.entries(schedules).forEach(([id, entry]) => {
            if (!entry || typeof entry !== 'object') return;
            const endDate = entry.endDate || entry.startDate;
            if (!isValidYmd(entry.startDate) || !isValidYmd(endDate) ||
                endDate < entry.startDate || !['NB', 'NL', 'NP', 'TC', 'TL', 'HD'].includes(entry.kind)) return;

            const remainingPeriods = subtractNbItSchedulePeriods(entry.startDate, endDate, monthRanges);
            if (remainingPeriods.length === 1 &&
                remainingPeriods[0].startDate === entry.startDate &&
                remainingPeriods[0].endDate === endDate) return;

            changedCount += 1;
            if (!remainingPeriods.length) {
                delete schedules[id];
                return;
            }
            const [firstPeriod, ...additionalPeriods] = remainingPeriods;
            schedules[id] = {
                ...entry,
                ...firstPeriod,
                updatedAt: now
            };
            additionalPeriods.forEach(period => {
                const splitId = push(scheduleRef).key;
                if (!splitId) throw new Error('Không thể tạo mã cho phần lịch được giữ lại.');
                schedules[splitId] = { ...entry, ...period, updatedAt: now };
            });
        });
        entriesToImport.forEach(({ id, value }) => {
            schedules[id] = value;
        });
        replacedCountAfterConfirmation = changedCount;
        return schedules;
    });
    if (!transaction.committed) {
        throw new Error('Không thể thay thế lịch. Tài khoản có thể đã thay đổi; vui lòng thử lại.');
    }
    if (userId !== getCurrentUserId()) throw new Error('Tài khoản đã thay đổi. Vui lòng tải lại lịch.');
    await loadNbItSchedule();
    await showCustomAlert(`Đã thay thế lịch trong ${parsed.periods.length} tháng; thêm ${entriesToImport.length} lịch và cập nhật ${replacedCountAfterConfirmation} mục lịch cũ.` +
        `${parsed.duplicateFileCells ? ` Đã gộp ${parsed.duplicateFileCells} lịch trùng hệt nhau trong file.` : ''}` +
        `${parsed.unknownEmployeeRows ? ` Không khớp ${parsed.unknownEmployeeRows} dòng mã nhân viên.` : ''}`);
}

async function loadNbItSchedule() {
    if (!nbItCalendar || !isAdmin()) return;
    const userId = getCurrentUserId();
    const requestToken = ++nbItLoadToken;
    nbItCalendar.replaceChildren();
    nbItScheduleCount.textContent = 'Đang tải lịch...';
    try {
        const [employeesSnapshot, entriesSnapshot] = await Promise.all([
            get(employeesRef()),
            get(nbItScheduleRef())
        ]);
        if (requestToken !== nbItLoadToken || userId !== getCurrentUserId() || !isAdmin()) return;
        nbItEmployees = [];
        if (employeesSnapshot.exists()) {
            employeesSnapshot.forEach(child => {
                const employee = child.val();
                if (employee && typeof employee === 'object' && isItEmployee(employee)) {
                    nbItEmployees.push({ ...employee, key: child.key });
                }
            });
        }
        nbItEmployees.sort((first, second) =>
            nbItEmployeeOrder(first) - nbItEmployeeOrder(second) ||
            employeeComparator(first, second)
        );
        renderNbItEmployeePicker(getSelectedNbItEmployeeKeys());
        nbItEntries = nbItScheduleEntriesFromSnapshot(entriesSnapshot, nbItEmployees);
        updateNbItSelectionControls();
        renderNbItCalendar();
    } catch (error) {
        if (requestToken !== nbItLoadToken || userId !== getCurrentUserId() || !isAdmin()) return;
        console.error('Lỗi tải LỊCH NB - IT:', error);
        nbItScheduleCount.textContent = 'Không thể tải lịch NB - IT.';
        const message = document.createElement('p');
        message.className = 'nb-it-error';
        message.textContent = `Không thể tải dữ liệu. Vui lòng thử tải lại. ${error?.message || String(error)}`;
        nbItCalendar.replaceChildren(message);
    }
}

function openNbItEntryForm(entry = null, employeeKey = '', date = '') {
    nbItEntryReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    resetNbItEntryForm();
    nbItEntryForm.hidden = false;
    nbItEntryModalTitle.textContent = entry ? 'Chỉnh sửa lịch' : 'Thêm lịch';
    nbItEntryModal.classList.add('show');
    nbItEntryModal.setAttribute('aria-hidden', 'false');
    renderNbItEmployeePicker(employeeKey ? [employeeKey] : []);
    if (date) {
        nbItStartDateInput.value = date;
        nbItEndDateInput.value = date;
    }
    if (entry) {
        nbItEntryIdInput.value = entry.id;
        nbItKindInput.value = entry.kind;
        const groupEntries = getNbItHdGroupEntries(entry);
        renderNbItEmployeePicker(groupEntries.map(item => item.employeeKey), entry.kind === 'HD');
        nbItLabelInput.value = entry.label || entry.kind;
        nbItStartDateInput.value = entry.startDate;
        nbItEndDateInput.value = entry.endDate || entry.startDate;
        nbItSaveBtn.textContent = 'Cập nhật';
        nbItDeleteBtn.hidden = false;
    }
    requestAnimationFrame(() => nbItEmployeePicker.querySelector('input')?.focus());
}

function startNbItCellEdit(cell, initialValue = '') {
    if (!(cell instanceof HTMLTableCellElement) || cell.querySelector('.nb-it-cell-editor')) return false;
    const entries = nbItEntries.filter(entry =>
        entry.employeeKey === cell.dataset.employeeKey &&
        entry.startDate <= cell.dataset.date &&
        (entry.endDate || entry.startDate) >= cell.dataset.date
    );
    const editableEntry = entries.length === 1 &&
        entries[0].kind === 'NB' &&
        entries[0].startDate === cell.dataset.date &&
        (entries[0].endDate || entries[0].startDate) === cell.dataset.date
        ? entries[0]
        : null;
    if (entries.length && !editableEntry) return false;

    const editor = document.createElement('input');
    editor.type = 'text';
    editor.className = 'nb-it-cell-editor';
    editor.maxLength = 2;
    editor.autocomplete = 'off';
    editor.spellcheck = false;
    editor.value = initialValue || (editableEntry ? 'NB' : '');
    editor.setAttribute('aria-label', `Nhập NB cho ngày ${cell.dataset.date}`);
    cell.replaceChildren(editor);
    editor.focus();
    if (!initialValue) editor.select();

    let finished = false;
    const finish = async save => {
        if (finished) return;
        finished = true;
        const value = editor.value.trim().toUpperCase();
        if (!save) {
            renderNbItCalendar();
            return;
        }
        if (!value) {
            if (!editableEntry) {
                renderNbItCalendar();
                return;
            }
            const userId = getCurrentUserId();
            try {
                if (!isAdmin() || !userId || userId !== getCurrentUserId()) {
                    throw new Error('Không có quyền hoặc tài khoản đã thay đổi.');
                }
                await remove(nbItScheduleRef(editableEntry.id));
                await loadNbItSchedule();
            } catch (error) {
                console.error('Lỗi xóa nhanh NB:', error);
                renderNbItCalendar();
                await showCustomAlert(`Không thể xóa ngày NB: ${error?.message || String(error)}`);
            }
            return;
        }
        if (value !== 'NB') {
            renderNbItCalendar();
            await showCustomAlert('Ô nhập nhanh chỉ nhận giá trị NB. Nhấn Escape để hủy.');
            return;
        }
        if (editableEntry) {
            renderNbItCalendar();
            return;
        }
        const userId = getCurrentUserId();
        const employee = nbItEmployees.find(item => item.key === cell.dataset.employeeKey);
        if (!isAdmin() || !userId || !employee || !isValidYmd(cell.dataset.date)) {
            renderNbItCalendar();
            await showCustomAlert('Không thể lưu NB: vui lòng kiểm tra quyền, nhân viên và ngày.');
            return;
        }
        editor.disabled = true;
        try {
            if (userId !== getCurrentUserId()) throw new Error('Tài khoản đã thay đổi. Vui lòng thử lại.');
            const entryRef = push(nbItScheduleRef());
            if (!entryRef.key) throw new Error('Không thể tạo mã lịch.');
            const now = Date.now();
            await set(entryRef, {
                employeeKey: employee.key,
                employeeCode: String(employee.code || ''),
                employeeName: String(employee.name || ''),
                kind: 'NB',
                label: 'NB',
                startDate: cell.dataset.date,
                endDate: cell.dataset.date,
                createdAt: now,
                updatedAt: now
            });
            await loadNbItSchedule();
        } catch (error) {
            console.error('Lỗi nhập nhanh NB:', error);
            renderNbItCalendar();
            await showCustomAlert(`Không thể lưu ngày NB: ${error?.message || String(error)}`);
        }
    };

    editor.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            void finish(true);
        } else if (event.key === 'Escape') {
            event.preventDefault();
            void finish(false);
        }
    });
    editor.addEventListener('blur', () => { void finish(true); }, { once: true });
    return true;
}

function scheduleAllowsMissingDate(status) {
    return ['Chờ', 'Chưa bắt đầu', 'Chưa xử lý'].includes(status);
}

function syncScheduleDateRequirements() {
    const required = !scheduleAllowsMissingDate(scheduleStatusInput.value);
    const dateInputs = activeScheduleType === 'maintenance'
        ? [maintenanceStartDateInput, maintenanceEndDateInput]
        : [scheduleDateInput, scheduleTimeInput];
    dateInputs.forEach(input => { input.required = required; });
}

function initializeScheduleStatusPicker() {
    const picker = document.getElementById('scheduleStatusPicker');
    const trigger = document.getElementById('scheduleStatusControl');
    const selectedLabel = document.getElementById('scheduleStatusValue');
    const optionsPanel = document.getElementById('scheduleStatusOptions');
    let activeIndex = -1;

    const refresh = () => {
        const options = Array.from(scheduleStatusInput.options);
        const selectedOption = options[scheduleStatusInput.selectedIndex] || options[0];
        selectedLabel.textContent = selectedOption ? selectedOption.textContent : '';
        optionsPanel.replaceChildren(...options.map((option, index) => {
            const item = document.createElement('div');
            item.id = `scheduleStatusOption${index}`;
            item.className = 'schedule-status-option';
            item.setAttribute('role', 'option');
            item.setAttribute('aria-selected', String(option === selectedOption));
            item.dataset.index = String(index);
            item.textContent = option.textContent;
            return item;
        }));
        trigger.disabled = scheduleStatusInput.disabled;
        if (activeIndex >= options.length) activeIndex = options.length - 1;
        if (!optionsPanel.hidden && options.length) {
            setActiveIndex(Math.max(0, scheduleStatusInput.selectedIndex));
        }
    };

    const setActiveIndex = index => {
        const options = Array.from(scheduleStatusInput.options);
        if (!options.length) return;
        activeIndex = (index + options.length) % options.length;
        optionsPanel.querySelectorAll('.schedule-status-option').forEach((item, itemIndex) => {
            item.classList.toggle('is-active', itemIndex === activeIndex);
        });
        trigger.setAttribute('aria-activedescendant', `scheduleStatusOption${activeIndex}`);
        optionsPanel.children[activeIndex].scrollIntoView({ block: 'nearest' });
    };

    const close = () => {
        optionsPanel.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
        trigger.removeAttribute('aria-activedescendant');
        picker.classList.remove('opens-up');
    };

    const open = () => {
        if (trigger.disabled) return;
        optionsPanel.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        const triggerRect = trigger.getBoundingClientRect();
        const containerRect = picker.closest('.modal-content')?.getBoundingClientRect();
        const boundaryTop = Math.max(8, containerRect ? containerRect.top : 0);
        const boundaryBottom = Math.min(
            window.innerHeight - 8,
            containerRect ? containerRect.bottom : window.innerHeight
        );
        const spaceAbove = triggerRect.top - boundaryTop - 6;
        const spaceBelow = boundaryBottom - triggerRect.bottom - 6;
        picker.classList.toggle(
            'opens-up',
            spaceBelow < optionsPanel.offsetHeight && spaceAbove > spaceBelow
        );
        setActiveIndex(Math.max(0, scheduleStatusInput.selectedIndex));
    };

    const selectOption = index => {
        const option = scheduleStatusInput.options[index];
        if (!option || option.disabled) return;
        const changed = scheduleStatusInput.value !== option.value;
        scheduleStatusInput.value = option.value;
        refresh();
        close();
        if (changed) scheduleStatusInput.dispatchEvent(new Event('change', { bubbles: true }));
        trigger.focus();
    };

    trigger.addEventListener('click', () => {
        if (optionsPanel.hidden) open();
        else close();
    });
    trigger.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (optionsPanel.hidden) {
                open();
            } else {
                setActiveIndex(activeIndex + (event.key === 'ArrowDown' ? 1 : -1));
            }
        } else if (event.key === 'Home' && !optionsPanel.hidden) {
            event.preventDefault();
            setActiveIndex(0);
        } else if (event.key === 'End' && !optionsPanel.hidden) {
            event.preventDefault();
            setActiveIndex(scheduleStatusInput.options.length - 1);
        } else if ((event.key === 'Enter' || event.key === ' ') && !optionsPanel.hidden) {
            event.preventDefault();
            selectOption(activeIndex);
        } else if (event.key === 'Escape' && !optionsPanel.hidden) {
            event.preventDefault();
            close();
        } else if (event.key === 'Tab') {
            close();
        }
    });
    optionsPanel.addEventListener('click', event => {
        const item = event.target.closest('.schedule-status-option');
        if (item) selectOption(Number(item.dataset.index));
    });
    document.addEventListener('click', event => {
        if (!picker.contains(event.target)) close();
    });
    scheduleStatusInput.addEventListener('change', refresh);

    refresh();
    return refresh;
}

function setScheduleTypeMode(type) {
    activeScheduleType = type === 'maintenance' ? 'maintenance' : 'storeVisit';
    scheduleTypeInput.value = activeScheduleType;
    const isMaintenance = activeScheduleType === 'maintenance';
    scheduleTypeField.hidden = true;
    scheduleTypeInput.disabled = true;
    scheduleForm.dataset.scheduleType = activeScheduleType;
    scheduleForm.querySelectorAll('[data-schedule-store-field]').forEach(field => {
        field.hidden = isMaintenance;
        field.querySelectorAll('input, textarea, select').forEach(control => {
            control.disabled = isMaintenance;
        });
    });
    scheduleForm.querySelectorAll('[data-schedule-maintenance-field]').forEach(field => {
        field.hidden = !isMaintenance;
        field.querySelectorAll('input, textarea, select').forEach(control => {
            control.disabled = !isMaintenance;
        });
    });
    maintenanceDashboard.hidden = !isMaintenance;
    storeVisitDashboard.hidden = isMaintenance;
    storeScheduleHead.hidden = isMaintenance;
    maintenanceScheduleHead.hidden = !isMaintenance;
    scheduleManagementTitle.textContent = isMaintenance ? 'Lịch bảo trì' : 'Lịch đi cửa hàng';
    scheduleListTitle.textContent = activeScheduleType === 'maintenance'
        ? 'Danh sách bảo trì'
        : 'Danh sách lịch đi cửa hàng';
    scheduleAssigneeLabel.textContent = isMaintenance ? 'Người phụ trách' : 'Người thực hiện';
    scheduleAssigneeInput.placeholder = isMaintenance ? 'Chọn người phụ trách' : 'Chọn người thực hiện';
    openScheduleFormBtn.textContent = isMaintenance ? '＋ Tạo lịch bảo trì' : '＋ Thêm lịch';

    const currentStatus = scheduleStatusInput.value;
    const statuses = isMaintenance
        ? [
            ['Đã lên lịch', 'ĐÃ LÊN LỊCH'],
            ['Đang bảo trì', 'ĐANG BẢO TRÌ'],
            ['Hoàn thành', 'ĐÃ HOÀN TẤT'],
            ['Cần chú ý', 'CẦN CHÚ Ý'],
            ['Chờ', 'CHỜ'],
            ['Đã hủy', 'ĐÃ HỦY']
        ]
        : [
            ['Chưa bắt đầu', 'CHƯA XỬ LÝ'],
            ['Đang thực hiện', 'ĐANG XỬ LÝ'],
            ['Chậm tiến độ', 'CHẬM TIẾN ĐỘ'],
            ['Đã lên lịch', 'ĐÃ LÊN LỊCH'],
            ['Hoàn thành', 'ĐÃ XỬ LÝ'],
            ['Chờ', 'CHỜ'],
            ['Đã hủy', 'ĐÃ HỦY']
        ];
    scheduleStatusInput.replaceChildren(...statuses.map(([value, label]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        return option;
    }));
    scheduleStatusInput.value = statuses.some(([value]) => value === currentStatus)
        ? currentStatus
        : statuses[0][0];
    scheduleStatusPickerSync();
    syncScheduleDateRequirements();
}

function getSafeScheduleUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
        const url = new URL(value);
        return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch {
        return '';
    }
}

function setScheduleFormMode(schedule = null) {
    const selectedDateValue = activeScheduleType === 'maintenance'
        ? getTodayString()
        : scheduleDateInput.value || getTodayString();
    if (!schedule) {
        editingScheduleId = null;
        editingScheduleDate = null;
        editingScheduleCreatedAt = null;
        editingScheduleData = null;
        scheduleForm.reset();
        scheduleDateInput.value = selectedDateValue;
        scheduleTimeInput.value = '07:00';
        scheduleTypeInput.value = activeScheduleType;
        maintenanceStartDateInput.value = selectedDateValue;
        maintenanceEndDateInput.value = selectedDateValue;
        maintenanceDueDateInput.value = '';
        maintenanceContentInput.value = '';
        maintenanceEquipmentInput.value = '';
        maintenanceCycleInput.value = '';
        maintenanceResultInput.value = '';
        maintenanceNoteInput.value = '';
        maintenanceEvidenceInput.value = '';
        maintenanceEvidenceCurrent.textContent = '';
        maintenanceLinkInput.value = '';
        scheduleStatusInput.value = activeScheduleType === 'maintenance' ? 'Đã lên lịch' : 'Chưa bắt đầu';
        scheduleStatusPickerSync();
        syncScheduleDateRequirements();
        saveScheduleBtn.textContent = 'Lưu lịch';
        scheduleEditorTitle.textContent = activeScheduleType === 'maintenance' ? 'Tạo lịch bảo trì' : 'Thêm lịch';
        return;
    }

    editingScheduleId = schedule.id;
    editingScheduleDate = schedule.storageDate || schedule.date;
    editingScheduleCreatedAt = schedule.createdAt || null;
    editingScheduleData = schedule;
    scheduleDateInput.value = schedule.date;
    scheduleTimeInput.value = schedule.time || (schedule.date ? '07:00' : '');
    scheduleTypeInput.value = schedule.type === 'maintenance' ? 'maintenance' : 'storeVisit';
    scheduleLocationInput.value = schedule.content || schedule.location || '';
    scheduleUnitInput.value = schedule.unit || schedule.location || '';
    scheduleAssigneeInput.value = schedule.assignee || '';
    if (activeScheduleType === 'maintenance') {
        maintenanceStartDateInput.value = schedule.startDate || schedule.date;
        maintenanceEndDateInput.value = schedule.endDate || schedule.date;
        maintenanceDueDateInput.value = schedule.dueDate || '';
        maintenanceContentInput.value = schedule.maintenanceContent || schedule.content || '';
        maintenanceEquipmentInput.value = schedule.equipment || '';
        maintenanceCycleInput.value = schedule.cycle || '';
        maintenanceResultInput.value = schedule.result || '';
        maintenanceNoteInput.value = schedule.note || '';
        maintenanceEvidenceInput.value = '';
        maintenanceEvidenceCurrent.textContent = schedule.evidenceName
            ? `Tệp hiện tại: ${schedule.evidenceName}`
            : (schedule.evidenceUrl ? 'Đã có bằng chứng đính kèm.' : '');
        maintenanceLinkInput.value = schedule.link || '';
    } else {
        scheduleNoteInput.value = schedule.note || '';
    }
    const maintenanceStatusMap = {
        'Chưa bắt đầu': 'Đã lên lịch',
        'Đang thực hiện': 'Đang bảo trì'
    };
    scheduleStatusInput.value = activeScheduleType === 'maintenance'
        ? maintenanceStatusMap[schedule.status] || schedule.status || 'Đã lên lịch'
        : schedule.status || 'Chưa bắt đầu';
    scheduleStatusPickerSync();
    syncScheduleDateRequirements();
    saveScheduleBtn.textContent = 'Lưu lịch';
    scheduleEditorTitle.textContent = activeScheduleType === 'maintenance' ? 'Sửa lịch bảo trì' : 'Sửa lịch';
}

function openScheduleEditorModal() {
    scheduleEditorModal.classList.add('show');
    scheduleEditorModal.setAttribute('aria-hidden', 'false');
    (activeScheduleType === 'maintenance' ? maintenanceContentInput : scheduleDateInput).focus();
}

async function loadScheduleList() {
    if (!scheduleDateInput || !scheduleList || !isAdmin()) return;
    const requestUserId = getCurrentUserId();
    const requestType = activeScheduleType;
    const requestToken = ++scheduleLoadToken;
    scheduleList.replaceChildren();
    if (scheduleCount) scheduleCount.textContent = 'Đang tải lịch...';
    if (deleteAllSchedulesBtn) deleteAllSchedulesBtn.disabled = true;
    try {
        const snapshot = await get(scheduleRef());
        if (requestToken !== scheduleLoadToken || requestType !== activeScheduleType ||
            !isAdmin() || requestUserId !== getCurrentUserId()) return;
        const records = [];
        if (snapshot.exists()) {
            snapshot.forEach(yearSnapshot => {
                yearSnapshot.forEach(monthSnapshot => {
                    monthSnapshot.forEach(daySnapshot => {
                        const date = `${yearSnapshot.key}-${String(monthSnapshot.key).padStart(2, '0')}-${String(daySnapshot.key).padStart(2, '0')}`;
                        if (!isValidYmd(date)) return;
                        daySnapshot.forEach(scheduleSnapshot => {
                            const schedule = scheduleSnapshot.val();
                            if (schedule && typeof schedule === 'object' && schedule.type === requestType) {
                                records.push({
                                    ...schedule,
                                    id: scheduleSnapshot.key,
                                    date: typeof schedule.date === 'string' ? schedule.date : date,
                                    storageDate: date
                                });
                            }
                        });
                    });
                });
            });
        }
        records.sort((a, b) =>
            (a.date || '9999-99-99').localeCompare(b.date || '9999-99-99') ||
            String(a.time || '07:00').localeCompare(String(b.time || '07:00')) ||
            Number(a.createdAt || 0) - Number(b.createdAt || 0)
        );
        if (deleteAllSchedulesBtn) deleteAllSchedulesBtn.disabled = records.length === 0;
        if (scheduleCount) {
            scheduleCount.textContent = requestType === 'maintenance'
                ? `Theo dõi lịch bảo trì thiết bị và hệ thống · ${records.length} hạng mục`
                : `${records.length} lịch đang theo dõi`;
        }
        if (requestType === 'maintenance') {
            const today = getTodayString();
            const activeRecords = records.filter(schedule =>
                !['Hoàn thành', 'Đã hủy'].includes(schedule.status)
            );
            maintenanceDueCount.textContent = String(activeRecords.filter(schedule =>
                schedule.dueDate && schedule.dueDate <= today
            ).length);
            maintenanceCompletedCount.textContent = String(records.filter(schedule =>
                schedule.status === 'Hoàn thành'
            ).length);
            maintenanceAttentionCount.textContent = String(activeRecords.filter(schedule =>
                schedule.status === 'Cần chú ý' || (schedule.dueDate && schedule.dueDate < today)
            ).length);
        } else {
            storeVisitPendingCount.textContent = String(records.filter(schedule =>
                !['Hoàn thành', 'Đã hủy'].includes(schedule.status)
            ).length);
            storeVisitCompletedCount.textContent = String(records.filter(schedule =>
                schedule.status === 'Hoàn thành'
            ).length);
            storeVisitDelayedCount.textContent = String(records.filter(schedule =>
                schedule.status === 'Chậm tiến độ'
            ).length);
        }

        if (records.length === 0) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');
            cell.colSpan = requestType === 'maintenance' ? 13 : 8;
            cell.className = 'schedule-empty';
            cell.textContent = requestType === 'maintenance'
                ? 'Chưa có lịch bảo trì.'
                : 'Chưa có lịch đi cửa hàng.';
            row.appendChild(cell);
            scheduleList.appendChild(row);
            return;
        }

        for (const [recordIndex, schedule] of records.entries()) {
            const row = document.createElement('tr');
            if (requestType === 'maintenance') {
                const numberCell = document.createElement('td');
                numberCell.textContent = String(recordIndex + 1);
                const unitCell = document.createElement('td');
                unitCell.textContent = schedule.unit || schedule.location || '—';
                const startCell = document.createElement('td');
                startCell.textContent = formatDisplayDate(schedule.startDate || schedule.date) || '—';
                const endCell = document.createElement('td');
                endCell.textContent = formatDisplayDate(schedule.endDate || schedule.date) || '—';
                const assigneeCell = document.createElement('td');
                assigneeCell.className = 'schedule-assignees';
                String(schedule.assignee || '—').split(',').map(name => name.trim()).filter(Boolean).forEach(name => {
                    const chip = document.createElement('span');
                    chip.textContent = name;
                    assigneeCell.appendChild(chip);
                });
                row.append(numberCell, unitCell, startCell, endCell, assigneeCell);
            } else {
                const dateCell = document.createElement('td');
                dateCell.className = 'schedule-date-cell';
                dateCell.textContent = schedule.date ? formatDisplayDate(schedule.date).replace(/-/g, '/') : '—';
                const timeCell = document.createElement('td');
                timeCell.textContent = schedule.time || (schedule.date ? '07:00' : '—');
                const contentCell = document.createElement('td');
                contentCell.className = 'schedule-content-cell';
                contentCell.textContent = schedule.content || '—';
                const unitCell = document.createElement('td');
                unitCell.textContent = schedule.unit || schedule.location || '—';
                const assigneeCell = document.createElement('td');
                assigneeCell.className = 'schedule-assignees';
                String(schedule.assignee || 'Chưa có người phụ trách')
                    .split(',')
                    .map(name => name.trim())
                    .filter(Boolean)
                    .forEach(name => {
                        const chip = document.createElement('span');
                        chip.textContent = name;
                        assigneeCell.appendChild(chip);
                    });
                row.append(dateCell, timeCell, contentCell, unitCell, assigneeCell);
            }
            const statusCell = document.createElement('td');
            const status = document.createElement('span');
            const storeStatusLabels = {
                'Chưa bắt đầu': 'CHƯA XỬ LÝ',
                'Đã lên lịch': 'ĐÃ LÊN LỊCH',
                'Đang thực hiện': 'ĐANG XỬ LÝ',
                'Chậm tiến độ': 'CHẬM TIẾN ĐỘ',
                'Đang bảo trì': 'ĐANG BẢO TRÌ',
                'Hoàn thành': 'ĐÃ XỬ LÝ',
                'Cần chú ý': 'CẦN CHÚ Ý',
                'Chờ': 'CHỜ',
                'Đã hủy': 'ĐÃ HỦY'
            };
            const statusKey = requestType === 'maintenance' &&
                ['Chưa bắt đầu', 'Đã lên lịch'].includes(schedule.status) ? 'scheduled'
                : schedule.status === 'Hoàn thành' ? 'done'
                : ['Đang thực hiện', 'Đang bảo trì'].includes(schedule.status) ? 'active'
                    : schedule.status === 'Chậm tiến độ' ? 'delayed'
                        : schedule.status === 'Đã lên lịch' ? 'scheduled'
                            : ['Chưa bắt đầu', 'Chưa xử lý'].includes(schedule.status) ? 'not-started'
                                : schedule.status === 'Chờ' ? 'waiting'
                                    : ['Cần chú ý', 'Đã hủy'].includes(schedule.status) ? 'cancelled' : 'pending';
            const maintenanceStatusLabels = {
                'Đã lên lịch': 'ĐÃ LÊN LỊCH',
                'Đang bảo trì': 'ĐANG BẢO TRÌ',
                'Hoàn thành': 'ĐÃ HOÀN TẤT',
                'Cần chú ý': 'CẦN CHÚ Ý',
                'Chờ': 'CHỜ',
                'Đã hủy': 'ĐÃ HỦY',
                'Chưa bắt đầu': 'ĐÃ LÊN LỊCH',
                'Đang thực hiện': 'ĐANG BẢO TRÌ'
            };
            status.className = `schedule-status schedule-status-${statusKey}`;
            status.textContent = (requestType === 'maintenance' ? maintenanceStatusLabels : storeStatusLabels)[schedule.status] ||
                (requestType === 'maintenance' ? 'ĐÃ LÊN LỊCH' : storeStatusLabels['Chưa bắt đầu']);
            statusCell.appendChild(status);
            row.appendChild(statusCell);
            if (requestType === 'maintenance') {
                const contentCell = document.createElement('td');
                contentCell.className = 'schedule-content-cell';
                contentCell.textContent = schedule.maintenanceContent || schedule.content || '—';
                const equipmentCell = document.createElement('td');
                equipmentCell.textContent = schedule.equipment || '—';
                const cycleCell = document.createElement('td');
                cycleCell.textContent = schedule.cycle || '—';
                const resultCell = document.createElement('td');
                resultCell.textContent = schedule.result || '—';
                const noteCell = document.createElement('td');
                noteCell.textContent = schedule.note || '—';
                const evidenceCell = document.createElement('td');
                const evidenceUrl = getSafeScheduleUrl(schedule.evidenceUrl);
                if (evidenceUrl) {
                    const evidenceLink = document.createElement('a');
                    evidenceLink.href = evidenceUrl;
                    evidenceLink.target = '_blank';
                    evidenceLink.rel = 'noopener noreferrer';
                    evidenceLink.textContent = schedule.evidenceName || 'Mở bằng chứng';
                    evidenceLink.className = 'schedule-evidence-link';
                    evidenceCell.appendChild(evidenceLink);
                }
                const externalLink = getSafeScheduleUrl(schedule.link);
                if (externalLink) {
                    const link = document.createElement('a');
                    link.href = externalLink;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    link.textContent = evidenceUrl ? 'Mở liên kết' : schedule.link;
                    link.className = 'schedule-evidence-link';
                    evidenceCell.appendChild(link);
                }
                if (!evidenceCell.childNodes.length) evidenceCell.textContent = '—';
                row.append(contentCell, equipmentCell, cycleCell, resultCell, noteCell, evidenceCell);
            } else {
                const noteCell = document.createElement('td');
                noteCell.textContent = schedule.note || '—';
                row.appendChild(noteCell);
            }
            const actions = document.createElement('td');
            actions.className = 'schedule-table-actions';
            const duplicateButton = document.createElement('button');
            duplicateButton.type = 'button';
            duplicateButton.className = 'schedule-action-btn schedule-duplicate-btn';
            duplicateButton.textContent = '🔁';
            duplicateButton.title = 'Nhân bản lịch';
            duplicateButton.setAttribute('aria-label', 'Nhân bản lịch');
            duplicateButton.onclick = async () => {
                if (!isAdmin()) { await showCustomAlert('Bạn không có quyền nhân bản lịch.'); return; }
                if (!await showCustomConfirm('Bạn có muốn nhân bản lịch này không?')) return;

                duplicateButton.disabled = true;
                showLoading();
                try {
                    const storageDate = schedule.storageDate || schedule.date;
                    if (!isValidYmd(storageDate)) throw new Error('Không xác định được ngày lưu lịch.');
                    const [year, month, day] = storageDate.split('-');
                    const scheduleCopy = { ...schedule };
                    delete scheduleCopy.id;
                    delete scheduleCopy.storageDate;
                    const now = Date.now();
                    await push(scheduleRef(year, month, day), {
                        ...scheduleCopy,
                        createdAt: now,
                        updatedAt: now
                    });
                    await loadScheduleList();
                    await showCustomAlert('🔁 Đã nhân bản lịch thành công.');
                } catch (error) {
                    console.error('Lỗi nhân bản lịch cửa hàng/bảo trì:', error);
                    await showCustomAlert(`Không thể nhân bản lịch: ${error && error.message ? error.message : String(error)}`);
                } finally {
                    duplicateButton.disabled = false;
                    hideLoading();
                }
            };
            const updateButton = document.createElement('button');
            updateButton.type = 'button';
            updateButton.className = 'schedule-action-btn schedule-edit-btn';
            updateButton.textContent = '✎';
            updateButton.title = 'Sửa lịch';
            updateButton.setAttribute('aria-label', 'Sửa lịch');
            updateButton.onclick = async () => {
                if (!isAdmin()) { await showCustomAlert('Bạn không có quyền chỉnh sửa lịch.'); return; }
                setScheduleFormMode(schedule);
                openScheduleEditorModal();
            };

            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.className = 'schedule-action-btn schedule-delete-btn';
            deleteButton.textContent = '×';
            deleteButton.title = 'Xóa lịch';
            deleteButton.setAttribute('aria-label', 'Xóa lịch');
            deleteButton.onclick = async () => {
                if (!isAdmin()) { await showCustomAlert('Bạn không có quyền xóa lịch.'); return; }
                if (!await showCustomConfirm('Bạn có chắc muốn xóa lịch này không?')) return;
                deleteButton.disabled = true;
                showLoading();
                try {
                    const [year, month, day] = (schedule.storageDate || schedule.date).split('-');
                    await remove(scheduleRef(year, month, day, schedule.id));
                    if (editingScheduleId === schedule.id && editingScheduleDate === (schedule.storageDate || schedule.date)) {
                        setScheduleFormMode();
                    }
                    await loadScheduleList();
                    await showCustomAlert('Đã xóa lịch thành công.');
                } catch (e) {
                    console.error('Lỗi xóa lịch cửa hàng/bảo trì:', e);
                    await showCustomAlert(`Không thể xóa lịch: ${e && e.message ? e.message : String(e)}`);
                } finally {
                    deleteButton.disabled = false;
                    hideLoading();
                }
            };
            actions.append(duplicateButton, updateButton, deleteButton);
            row.appendChild(actions);
            const scheduleHeaders = (requestType === 'maintenance' ? maintenanceScheduleHead : storeScheduleHead)
                .querySelectorAll('th');
            row.querySelectorAll('td').forEach((cell, index) => {
                cell.dataset.label = scheduleHeaders[index].getAttribute('aria-label') ||
                    scheduleHeaders[index].textContent.trim() || 'Thao tác';
            });
            const cells = Array.from(row.cells);
            const mobileCell = document.createElement('td');
            mobileCell.className = 'schedule-mobile-cell';
            mobileCell.colSpan = cells.length;

            const card = document.createElement('article');
            card.className = 'schedule-mobile-card';
            const heading = document.createElement('div');
            heading.className = 'schedule-mobile-card-heading';
            const startDate = document.createElement('span');
            startDate.className = 'schedule-mobile-card-date';
            const startDateText = cells[requestType === 'maintenance' ? 2 : 0].textContent.trim();
            if (requestType === 'maintenance') {
                const endDateText = cells[3].textContent.trim();
                startDate.textContent = `${startDateText} → ${endDateText}`;
                startDate.setAttribute('aria-label', `Từ ngày ${startDateText} đến ngày ${endDateText}`);
            } else {
                startDate.textContent = startDateText;
            }
            heading.append(startDate, cells[5].firstElementChild.cloneNode(true));

            const title = document.createElement('h3');
            title.className = 'schedule-mobile-card-title';
            title.textContent = cells[requestType === 'maintenance' ? 6 : 2].textContent.trim();

            const unit = document.createElement('p');
            unit.className = 'schedule-mobile-card-unit';
            unit.textContent = cells[requestType === 'maintenance' ? 1 : 3].textContent.trim();

            const details = document.createElement('details');
            details.className = 'schedule-mobile-card-details';
            const summary = document.createElement('summary');
            summary.textContent = 'Xem chi tiết';
            const detailList = document.createElement('dl');
            detailList.className = 'schedule-mobile-card-detail-list';
            const primaryIndexes = new Set([
                requestType === 'maintenance' ? 2 : 0,
                ...(requestType === 'maintenance' ? [3] : []),
                5,
                requestType === 'maintenance' ? 6 : 2,
                requestType === 'maintenance' ? 1 : 3,
                ...(requestType === 'maintenance' ? [0] : [])
            ]);
            cells.forEach((cell, index) => {
                if (primaryIndexes.has(index) || index === cells.length - 1) return;
                const item = document.createElement('div');
                item.className = 'schedule-mobile-card-detail';
                const label = document.createElement('dt');
                label.textContent = cell.dataset.label;
                const value = document.createElement('dd');
                if (cell.classList.contains('schedule-assignees')) {
                    value.classList.add('schedule-assignees');
                }
                cell.childNodes.forEach(node => value.appendChild(node.cloneNode(true)));
                item.append(label, value);
                detailList.appendChild(item);
            });
            details.append(summary, detailList);

            const mobileActions = document.createElement('div');
            mobileActions.className = 'schedule-mobile-card-actions';
            Array.from(actions.querySelectorAll('button')).forEach(button => {
                const mobileButton = button.cloneNode(true);
                mobileButton.addEventListener('click', () => {
                    if (!button.disabled) button.click();
                });
                mobileActions.appendChild(mobileButton);
            });

            card.append(heading, title, unit, details, mobileActions);
            mobileCell.appendChild(card);
            row.appendChild(mobileCell);
            scheduleList.appendChild(row);
        }
    } catch (e) {
        if (requestToken !== scheduleLoadToken || requestType !== activeScheduleType ||
            !isAdmin() || requestUserId !== getCurrentUserId()) return;
        console.error('Lỗi tải lịch cửa hàng/bảo trì:', e);
        const row = document.createElement('tr');
        const message = document.createElement('td');
        message.colSpan = requestType === 'maintenance' ? 13 : 8;
        message.className = 'schedule-empty schedule-error';
        message.textContent = 'Không thể tải lịch. Vui lòng thử tải lại.';
        row.appendChild(message);
        scheduleList.appendChild(row);
        if (scheduleCount) scheduleCount.textContent = 'Không thể tải danh sách lịch';
        await showCustomAlert(`Không thể tải lịch: ${e && e.message ? e.message : String(e)}`);
    }
}

let employeeRecords = [];
let employeeTaskOptionsLoaded = false;
let employeeRequesterOptions = [];
let employeeAssigneeOptions = [];
let employeeUnitOptions = [];
let selectedTaskRequesterUnit = '';
let selectedEquipmentRecipientUnit = '';
let selectedEquipmentProposalUnit = '';
let originalTaskRequesterValue = '';
const scheduleUnitExcludedOptions = new Set([
    'ban hang',
    'ban kiem soat',
    'dich vu',
    'ke toan',
    'khac',
    'kho tong',
    'phu tung',
    'quan ly head'
]);
let activeEmployeeAutocomplete = null;
let employeeAutocompleteDismissalBound = false;
let employeePage = 1;
let employeesPerPage = 50;
let employeeSelectedUnit = '';
let employeeSelectedUnitType = '';
const expandedEmployeeDepartments = new Set();
let initializedEmployeeDepartments = false;
let employeeEditReturnFocus = null;

function normalizeEmployeeText(value) {
    return String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, character => character === 'Đ' ? 'D' : 'd')
        .toLowerCase()
        .trim();
}

function appendEmployeeSearchHighlights(element, value, query) {
    const text = String(value ?? '');
    const terms = normalizeEmployeeText(query).split(/\s+/).filter(Boolean);
    if (!terms.length || !text) {
        element.textContent = text;
        return;
    }

    let normalizedText = '';
    const sourcePositions = [];
    for (let offset = 0; offset < text.length;) {
        const character = String.fromCodePoint(text.codePointAt(offset));
        const end = offset + character.length;
        const normalizedCharacter = normalizeEmployeeText(character);
        normalizedText += normalizedCharacter;
        for (let index = 0; index < normalizedCharacter.length; index += 1) {
            sourcePositions.push({ start: offset, end });
        }
        offset = end;
    }

    const matches = [];
    terms.forEach(term => {
        let matchIndex = normalizedText.indexOf(term);
        while (matchIndex !== -1) {
            const firstPosition = sourcePositions[matchIndex];
            const lastPosition = sourcePositions[matchIndex + term.length - 1];
            if (firstPosition && lastPosition) matches.push({ start: firstPosition.start, end: lastPosition.end });
            matchIndex = normalizedText.indexOf(term, matchIndex + term.length);
        }
    });
    matches.sort((first, second) => first.start - second.start || first.end - second.end);

    let offset = 0;
    matches.forEach(match => {
        if (match.start < offset) {
            offset = Math.max(offset, match.end);
            return;
        }
        element.append(document.createTextNode(text.slice(offset, match.start)));
        const highlighted = document.createElement('mark');
        highlighted.className = 'employee-search-highlight';
        highlighted.textContent = text.slice(match.start, match.end);
        element.appendChild(highlighted);
        offset = match.end;
    });
    element.append(document.createTextNode(text.slice(offset)));
}

function normalizeEmployeeDate(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
    }
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        const parsed = XLSX.SSF.parse_date_code(value);
        if (parsed) return `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`;
    }
    const valueString = String(value ?? '').trim();
    if (!valueString) return '';
    const normalized = normalizeDateString(valueString);
    return normalized && isValidYmd(normalized) ? normalized : '';
}

function employeeDepartment(employee) {
    return String(employee.department || 'Chưa phân loại').trim() || 'Chưa phân loại';
}

const employeeDepartmentOrder = [
    'ban giam doc',
    'phong cskh',
    'phong it',
    'phong kinh doanh',
    'phong nhan su dao tao',
    'phong tai chinh ke toan'
];

function compareEmployeeDepartments(first, second) {
    const firstName = normalizeEmployeeText(first).replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const secondName = normalizeEmployeeText(second).replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const firstOrder = employeeDepartmentOrder.indexOf(firstName);
    const secondOrder = employeeDepartmentOrder.indexOf(secondName);
    const firstRank = firstOrder < 0 ? employeeDepartmentOrder.length : firstOrder;
    const secondRank = secondOrder < 0 ? employeeDepartmentOrder.length : secondOrder;

    return firstRank - secondRank || first.localeCompare(second, 'vi', { numeric: true });
}

async function loadEmployeeTaskOptions() {
    if (employeeTaskOptionsLoaded) return;

    try {
        const snapshot = await get(employeesRef());
        const requesterOptions = [];
        const assigneeOptions = [];
        const departments = new Map();
        const locations = new Map();
        if (snapshot.exists()) {
            snapshot.forEach(child => {
                const employee = child.val();
                if (!employee || typeof employee !== 'object') return;
                const code = String(employee.code || '').trim();
                const name = String(employee.name || '').trim();
                if (code && name) {
                    const detailPosition = String(employee.positionDetail || '').trim();
                    requesterOptions.push({
                        value: `${code} _ ${name} _ ${detailPosition}`,
                        code,
                        name,
                        detailPosition,
                        department: String(employee.department || '').trim(),
                        location: String(employee.location || '').trim()
                    });
                    const searchablePosition = normalizeEmployeeText([
                        detailPosition,
                        employee.position,
                        employee.department
                    ].join(' '));
                    if (/(^|[^a-z0-9])(it|cntt)(?=$|[^a-z0-9])/.test(searchablePosition)) {
                        assigneeOptions.push({
                            value: `${code} _ ${name} _ ${detailPosition}`,
                            code,
                            name,
                            detailPosition
                        });
                    }
                }

                const department = String(employee.department || '').trim();
                const location = String(employee.location || '').trim();
                if (department) departments.set(normalizeEmployeeText(department), department);
                if (location) locations.set(normalizeEmployeeText(location), location);
            });
        }

        requesterOptions.sort((first, second) => first.value.localeCompare(second.value, 'vi', { numeric: true }));
        employeeRequesterOptions = requesterOptions;
        assigneeOptions.sort((first, second) => first.value.localeCompare(second.value, 'vi', { numeric: true }));
        employeeAssigneeOptions = assigneeOptions;
        const orderedLocations = [...locations.values()].sort(compareEmployeeLocations);
        departments.set('phong it', 'Phòng IT');
        const orderedDepartments = [...departments.values()].sort(compareEmployeeDepartments);
        const management = orderedDepartments.filter(value => normalizeEmployeeText(value) === 'ban giam doc');
        const otherDepartments = orderedDepartments.filter(value => normalizeEmployeeText(value) !== 'ban giam doc');
        employeeUnitOptions = [
            ...management.map(value => ({ value, group: 'Ban Giám Đốc', filterType: 'department' })),
            ...otherDepartments.map(value => ({ value, group: 'Phòng ban', filterType: 'department' })),
            ...orderedLocations.map(value => ({ value, group: 'Đơn vị cửa hàng', filterType: 'location' }))
        ];
        employeeTaskOptionsLoaded = true;
    } catch (error) {
        console.error('Lỗi tải gợi ý đơn vị và nhân viên từ danh sách nhân viên:', error);
        await showCustomAlert(`Không thể tải gợi ý đơn vị và nhân viên: ${error?.message || String(error)}`);
    }
}

function closeEmployeeAutocomplete() {
    if (!activeEmployeeAutocomplete) return;
    activeEmployeeAutocomplete.input.setAttribute('aria-expanded', 'false');
    activeEmployeeAutocomplete.input.removeAttribute('aria-activedescendant');
    activeEmployeeAutocomplete.popup.remove();
    activeEmployeeAutocomplete = null;
}

function getScheduleStoreUnitIdentity(value) {
    return normalizeEmployeeText(value)
        .replace(/[^\w\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^[a-z]{1,3}\s*\d+\s+/, '')
        .replace(/^head\s+/, '')
        .replace(/^hong duc\s+/, '');
}

function isExcludedEmployeeUnit(value) {
    return scheduleUnitExcludedOptions.has(getScheduleStoreUnitIdentity(value));
}

function positionEmployeeAutocomplete() {
    if (!activeEmployeeAutocomplete) return;
    const { input, popup } = activeEmployeeAutocomplete;
    const rect = input.getBoundingClientRect();
    const margin = 8;
    const below = window.innerHeight - rect.bottom - margin;
    const above = rect.top - margin;
    const openAbove = below < 170 && above > below;
    const availableHeight = Math.max(80, Math.min(300, openAbove ? above : below));
    const width = Math.min(rect.width, window.innerWidth - margin * 2);

    popup.style.width = `${width}px`;
    popup.style.maxHeight = `${availableHeight}px`;
    popup.style.left = `${Math.max(margin, Math.min(rect.left, window.innerWidth - width - margin))}px`;
    popup.style.top = `${openAbove ? Math.max(margin, rect.top - availableHeight - 6) : rect.bottom + 6}px`;
}

function parseScheduleAssignees(value) {
    return String(value ?? '').split(',').map(name => name.trim()).filter(Boolean);
}

function renderEmployeeAutocomplete() {
    if (!activeEmployeeAutocomplete) return;
    const { input, popup, type } = activeEmployeeAutocomplete;
    const isUnitField = type === 'unit' || type === 'scheduleUnit' ||
        type === 'employeeDirectoryUnit' || type === 'equipmentRecipientUnit' ||
        type === 'equipmentProposalUnit';
    const isEmployeeDirectoryUnit = type === 'employeeDirectoryUnit';
    const isScheduleAssignee = type === 'scheduleAssignee';
    const isEquipmentRecipientName = type === 'equipmentRecipientName';
    const isEquipmentProposalProposer = type === 'equipmentProposalProposer';
    const isEquipmentProposalRecipient = type === 'equipmentProposalRecipient';
    const isMultiPersonField = type === 'requester' || type === 'assignee' || isScheduleAssignee;
    const queryValue = isMultiPersonField ? input.value.split(',').pop().trim() : input.value;
    const query = isEmployeeDirectoryUnit && input.value === employeeSelectedUnit
        ? ''
        : normalizeEmployeeText(queryValue);
    const hasReachedAssigneeLimit = isScheduleAssignee &&
        parseScheduleAssignees(input.value.split(',').slice(0, -1).join(',')).length >= 5;
    const selectedTaskUnit = normalizeEmployeeText(selectedTaskRequesterUnit);
    const requestersInSelectedUnit = type === 'requester' && selectedTaskUnit
        ? employeeRequesterOptions.filter(item =>
            normalizeEmployeeText(item.department) === selectedTaskUnit ||
            normalizeEmployeeText(item.location) === selectedTaskUnit
        )
        : [];
    const equipmentRecipientsInSelectedUnit = isEquipmentRecipientName && selectedEquipmentRecipientUnit
        ? employeeRequesterOptions.filter(item =>
            normalizeEmployeeText(item.location) === normalizeEmployeeText(selectedEquipmentRecipientUnit)
        )
        : [];
    const proposalProposersInSelectedUnit = isEquipmentProposalProposer && selectedEquipmentProposalUnit
        ? employeeRequesterOptions.filter(item =>
            normalizeEmployeeText(item.location) === normalizeEmployeeText(selectedEquipmentProposalUnit) ||
            normalizeEmployeeText(item.department) === normalizeEmployeeText(selectedEquipmentProposalUnit)
        )
        : [];
    let source;
    if (isUnitField) {
        source = employeeUnitOptions.filter(item =>
            !isExcludedEmployeeUnit(item.value) &&
            (type !== 'equipmentRecipientUnit' ||
                (item.filterType === 'location' && normalizeEmployeeText(item.value) !== 'chua phan loai'))
        );
    } else if (type === 'assignee' || type === 'equipmentSender' || isScheduleAssignee) {
        source = employeeAssigneeOptions;
    } else if (isEquipmentRecipientName) {
        source = equipmentRecipientsInSelectedUnit;
    } else if (isEquipmentProposalProposer) {
        source = proposalProposersInSelectedUnit;
    } else if (isEquipmentProposalRecipient) {
        source = employeeAssigneeOptions;
    } else if (type === 'requester' && requestersInSelectedUnit.length) {
        source = requestersInSelectedUnit;
    } else {
        source = employeeRequesterOptions;
    }
    const matches = source.filter(item => normalizeEmployeeText(item.value).includes(query)).slice(0, 40);
    const allUnitsMatch = isEmployeeDirectoryUnit &&
        (!query || normalizeEmployeeText('Tất cả đơn vị').includes(query));
    const visibleMatches = [
        ...(allUnitsMatch ? [{ value: '', group: '', filterType: '' }] : []),
        ...matches
    ];
    const visibleItems = [];
    popup.replaceChildren();

    if (!visibleMatches.length || hasReachedAssigneeLimit) {
        const empty = document.createElement('div');
        empty.className = 'employee-autocomplete-empty';
        empty.textContent = hasReachedAssigneeLimit
            ? 'Đã chọn tối đa 5 người'
            : isEquipmentRecipientName && !selectedEquipmentRecipientUnit
                ? 'Chọn đơn vị nhận trước'
            : isEquipmentProposalProposer && !selectedEquipmentProposalUnit
                ? 'Chọn đơn vị trước'
            : isEquipmentProposalRecipient
                ? query
                    ? 'Không tìm thấy thành viên IT phù hợp'
                    : 'Chưa có thành viên IT trong danh sách nhân viên'
            : query ? 'Không tìm thấy kết quả phù hợp' : 'Chưa có dữ liệu gợi ý';
        popup.appendChild(empty);
        positionEmployeeAutocomplete();
        return;
    }

    let currentGroup = '';
    visibleMatches.forEach(item => {
        if (isUnitField && item.group !== currentGroup) {
            currentGroup = item.group;
            if (currentGroup) {
                const heading = document.createElement('div');
                heading.className = 'employee-autocomplete-group';
                heading.textContent = currentGroup;
                popup.appendChild(heading);
            }
        }

        const option = document.createElement('button');
        option.type = 'button';
        const isPersonOption = !isUnitField;
        option.className = `employee-autocomplete-option ${isPersonOption ? 'employee-autocomplete-requester' : 'employee-autocomplete-unit'}`;
        option.setAttribute('role', 'option');
        option.setAttribute('aria-selected', 'false');
        option.id = `employee-autocomplete-option-${visibleItems.length}`;
        if (isPersonOption) {
            const code = document.createElement('span');
            code.className = 'employee-autocomplete-code';
            code.textContent = item.code;
            const name = document.createElement('span');
            name.className = 'employee-autocomplete-name';
            name.textContent = item.name;
            const detail = document.createElement('span');
            detail.className = 'employee-autocomplete-detail';
            detail.textContent = item.detailPosition || 'Chưa có chức danh chi tiết';
            option.append(code, name, detail);
            popup.appendChild(option);
        } else {
            option.textContent = isEmployeeDirectoryUnit && !item.value ? 'Tất cả đơn vị' : item.value;
            popup.appendChild(option);
        }
        visibleItems.push({ item, option });
        option.addEventListener('mousedown', event => event.preventDefault());
        option.addEventListener('click', () => {
            if (isScheduleAssignee) {
                const assignees = parseScheduleAssignees(input.value.split(',').slice(0, -1).join(','));
                const alreadySelected = assignees.some(name => normalizeEmployeeText(name) === normalizeEmployeeText(item.value));
                if (!alreadySelected && assignees.length >= 5) {
                    showCustomAlert('Chỉ được chọn tối đa 5 người thực hiện.');
                    return;
                }
                if (!alreadySelected) assignees.push(item.value);
                input.value = assignees.join(', ');
            } else if (isMultiPersonField) {
                const values = parseScheduleAssignees(input.value.split(',').slice(0, -1).join(','));
                const alreadySelected = values.some(value =>
                    normalizeEmployeeText(value) === normalizeEmployeeText(item.value)
                );
                if (!alreadySelected) values.push(item.value);
                input.value = values.join(', ');
            } else if (isEmployeeDirectoryUnit) {
                employeeSelectedUnit = item.value;
                employeeSelectedUnitType = item.filterType || '';
                input.value = item.value;
                employeePage = 1;
                expandedEmployeeDepartments.clear();
                initializedEmployeeDepartments = false;
                updateEmployeeDepartmentFilter();
                renderEmployees();
            } else if (type === 'unit') {
                if (selectedTaskRequesterUnit !== item.value) requesterInput.value = '';
                selectedTaskRequesterUnit = item.value;
                input.value = item.value;
                requesterInput.disabled = false;
                requesterInput.placeholder = 'Tìm và chọn người yêu cầu';
                requesterInput.setAttribute('aria-disabled', 'false');
            } else if (type === 'equipmentRecipientUnit') {
                selectedEquipmentRecipientUnit = item.value;
                input.value = item.value;
                const recipientNameInput = document.querySelector('#equipmentLogForm [name="recipientName"]');
                recipientNameInput.value = '';
                recipientNameInput.disabled = false;
                recipientNameInput.placeholder = 'Chọn người nhận';
            } else if (type === 'equipmentProposalUnit') {
                selectedEquipmentProposalUnit = item.value;
                input.value = item.value;
                const proposerInput = document.querySelector('#equipmentProposalForm [name="proposer"]');
                proposerInput.value = '';
                proposerInput.disabled = false;
                proposerInput.placeholder = 'Chọn người đề xuất';
            } else {
                input.value = item.value;
            }
            closeEmployeeAutocomplete();
            input.focus();
        });
    });

    activeEmployeeAutocomplete.items = visibleItems;
    activeEmployeeAutocomplete.activeIndex = -1;
    input.removeAttribute('aria-activedescendant');
    positionEmployeeAutocomplete();
}

async function openEmployeeAutocomplete(input, type) {
    await loadEmployeeTaskOptions();
    if (document.activeElement !== input) return;
    closeEmployeeAutocomplete();

    const popup = document.createElement('div');
    popup.className = 'employee-autocomplete-list';
    const popupIds = {
        requester: 'employeeRequesterList',
        assignee: 'employeeAssigneeList',
        unit: 'employeeUnitList',
        employeeDirectoryUnit: 'employeeDirectoryUnitList',
        scheduleUnit: 'scheduleUnitEmployeeList',
        scheduleAssignee: 'scheduleAssigneeEmployeeList',
        equipmentSender: 'equipmentSenderEmployeeList',
        equipmentRecipientUnit: 'equipmentRecipientUnitList',
        equipmentRecipientName: 'equipmentRecipientNameList',
        equipmentProposalUnit: 'equipmentProposalUnitList',
        equipmentProposalProposer: 'equipmentProposalProposerList',
        equipmentProposalRecipient: 'equipmentProposalRecipientList'
    };
    popup.id = popupIds[type];
    popup.setAttribute('role', 'listbox');
    document.body.appendChild(popup);
    input.setAttribute('aria-expanded', 'true');
    activeEmployeeAutocomplete = { input, type, popup, items: [], activeIndex: -1 };
    renderEmployeeAutocomplete();

    if (!employeeAutocompleteDismissalBound) {
        document.addEventListener('pointerdown', event => {
            if (!activeEmployeeAutocomplete) return;
            if (!activeEmployeeAutocomplete.popup.contains(event.target) && activeEmployeeAutocomplete.input !== event.target) {
                closeEmployeeAutocomplete();
            }
        });
        document.addEventListener('scroll', positionEmployeeAutocomplete, true);
        window.addEventListener('resize', positionEmployeeAutocomplete);
        employeeAutocompleteDismissalBound = true;
    }
}

function setupEmployeeAutocomplete(input, type) {
    input.addEventListener('focus', () => openEmployeeAutocomplete(input, type));
    input.addEventListener('blur', () => {
        if (activeEmployeeAutocomplete?.input === input) closeEmployeeAutocomplete();
    });
    input.addEventListener('input', () => {
        if (activeEmployeeAutocomplete?.input === input) {
            renderEmployeeAutocomplete();
        } else {
            openEmployeeAutocomplete(input, type);
        }
    });
    input.addEventListener('keydown', event => {
        if (!activeEmployeeAutocomplete || activeEmployeeAutocomplete.input !== input) return;
        const { items } = activeEmployeeAutocomplete;
        if (event.key === 'Escape') {
            closeEmployeeAutocomplete();
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            if (!items.length) return;
            event.preventDefault();
            const direction = event.key === 'ArrowDown' ? 1 : -1;
            activeEmployeeAutocomplete.activeIndex = activeEmployeeAutocomplete.activeIndex < 0
                ? (direction > 0 ? 0 : items.length - 1)
                : (activeEmployeeAutocomplete.activeIndex + direction + items.length) % items.length;
            items.forEach(({ option }, index) => {
                const selected = index === activeEmployeeAutocomplete.activeIndex;
                option.classList.toggle('is-active', selected);
                option.setAttribute('aria-selected', String(selected));
            });
            input.setAttribute('aria-activedescendant', items[activeEmployeeAutocomplete.activeIndex].option.id);
            items[activeEmployeeAutocomplete.activeIndex].option.scrollIntoView({ block: 'nearest' });
        } else if (event.key === 'Enter' && activeEmployeeAutocomplete.activeIndex >= 0) {
            event.preventDefault();
            items[activeEmployeeAutocomplete.activeIndex].option.click();
        }
    });
}

function employeeLocation(employee) {
    return String(employee.location || 'Chưa phân loại').trim() || 'Chưa phân loại';
}

function employeeMatchesSelectedUnit(employee) {
    if (!employeeSelectedUnit) return true;
    return employeeSelectedUnitType === 'department'
        ? employeeDepartment(employee) === employeeSelectedUnit
        : employeeLocation(employee) === employeeSelectedUnit;
}

function employeePositionRank(employee) {
    const normalizeLocation = value => normalizeEmployeeText(value)
        .replace(/[^\w\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^[a-z]{1,3}\s*\d+\s+/, '')
        .replace(/^head\s+/, '')
        .replace(/^hong duc\s+/, '');
    const isHeadOffice = normalizeLocation(employeeLocation(employee)) === 'vp cong ty';
    const positions = [employee.position, employee.positionDetail]
        .map(position => normalizeEmployeeText(position))
        .filter(Boolean);
    const hierarchy = isHeadOffice
        ? [
            ['truong phong'],
            ['quyen truong phong'],
            ['pho phong'],
            ['quyen pho phong'],
            ['giam sat'],
            ['to truong', 'to tuong'],
            ['to pho'],
            ['chuyen vien']
        ]
        : [
            ['cua hang truong'],
            ['cua hang pho'],
            ['to truong', 'to tuong'],
            ['to pho'],
            ['nhan vien']
        ];
    const ranks = positions.map(position => isHeadOffice
        ? hierarchy.findIndex((patterns, index) => {
            const matchesRole = patterns.some(pattern => position.includes(pattern));
            const isAuthorizedRole = index === 1 || index === 3;
            return matchesRole && (isAuthorizedRole
                ? position.includes('quyen ')
                : !position.includes('quyen '));
        })
        : hierarchy.findIndex(patterns =>
            patterns.some(pattern => position.includes(pattern))
        )).filter(rank => rank >= 0);
    return ranks.length ? Math.min(...ranks) : hierarchy.length;
}

const employeeLocationOrder = [
    'mau than',
    'nam can tho',
    'vinh thanh',
    'vi thuy',
    'chau thanh',
    'lo te',
    'soc trang',
    'haus'
];

function compareEmployeeLocations(first, second) {
    const normalizeLocation = location => normalizeEmployeeText(location)
        .replace(/[^\w\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^[a-z]{1,3}\s*\d+\s+/, '');
    const getLocationOrder = location => {
        let normalized = normalizeLocation(location).replace(/^head\s+/, '');
        if (normalized === 'vp cong ty') return { rank: 0, branch: 0 };

        normalized = normalized.replace(/^hong duc\s+/, '');
        const branchMatch = normalized.match(/^([0-9]+)$/);
        if (branchMatch) return { rank: 1, branch: Number(branchMatch[1]) };

        const locationIndex = employeeLocationOrder.indexOf(normalized);
        return {
            rank: locationIndex < 0 ? employeeLocationOrder.length + 2 : locationIndex + 2,
            branch: 0
        };
    };
    const firstOrder = getLocationOrder(first);
    const secondOrder = getLocationOrder(second);

    if (firstOrder.rank !== secondOrder.rank) return firstOrder.rank - secondOrder.rank;
    if (firstOrder.rank === 1) return firstOrder.branch - secondOrder.branch;
    return first.localeCompare(second, 'vi', { numeric: true });
}

function employeeComparator(a, b) {
    return compareEmployeeLocations(employeeLocation(a), employeeLocation(b)) ||
        employeeDepartment(a).localeCompare(employeeDepartment(b), 'vi') ||
        employeePositionRank(a) - employeePositionRank(b) ||
        String(a.code || '').localeCompare(String(b.code || ''), 'vi', { numeric: true }) ||
        String(a.name || '').localeCompare(String(b.name || ''), 'vi');
}

function renderEmployeePagination(total, pageCount) {
    employeePagination.replaceChildren();
    const addPageButton = (label, page, disabled = false, current = false, ariaLabel = '') => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `employee-page-btn${current ? ' is-current' : ''}`;
        button.textContent = label;
        button.disabled = disabled;
        if (ariaLabel) button.setAttribute('aria-label', ariaLabel);
        if (current) button.setAttribute('aria-current', 'page');
        button.addEventListener('click', () => {
            employeePage = page;
            renderEmployees();
        });
        employeePagination.appendChild(button);
    };

    const firstPage = Math.max(1, employeePage - 2);
    const lastPage = Math.min(pageCount, firstPage + 4);
    addPageButton('≪', 1, employeePage === 1, false, 'Trang đầu');
    addPageButton('‹', Math.max(1, employeePage - 1), employeePage === 1, false, 'Trang trước');
    for (let page = firstPage; page <= lastPage; page += 1) {
        addPageButton(String(page), page, false, page === employeePage, `Trang ${page}`);
    }
    addPageButton('›', Math.min(pageCount, employeePage + 1), employeePage >= pageCount, false, 'Trang sau');
    addPageButton('≫', pageCount, employeePage >= pageCount, false, 'Trang cuối');

    const start = total ? (employeePage - 1) * employeesPerPage + 1 : 0;
    const end = Math.min(employeePage * employeesPerPage, total);
    employeePageSummary.replaceChildren();
    const range = document.createElement('strong');
    range.textContent = `${start}–${end}`;
    employeePageSummary.append(range, document.createTextNode(` trên ${total} nhân viên`));
}

function renderEmployees() {
    const query = normalizeEmployeeText(employeeSearch.value);
    const selectedDepartment = employeeDepartmentFilter.value;
    const filtered = employeeRecords
        .filter(employeeMatchesSelectedUnit)
        .filter(employee => !selectedDepartment || employeeDepartment(employee) === selectedDepartment)
        .filter(employee => {
            if (!query) return true;
            return [
                employee.code,
                employee.name,
                employee.location,
                employee.attendanceId,
                employee.position,
                employee.positionDetail,
                employee.phone,
                employee.birthDate,
                employee.gender,
                employee.email,
                employee.department,
                employee.status
            ].some(value => normalizeEmployeeText(value).includes(query));
        })
        .sort(employeeComparator);

    const pageCount = Math.max(1, Math.ceil(filtered.length / employeesPerPage));
    employeePage = Math.min(employeePage, pageCount);
    const startIndex = (employeePage - 1) * employeesPerPage;
    const pageRecords = filtered.slice(startIndex, startIndex + employeesPerPage);
    const locations = new Map();
    filtered.forEach(employee => {
        const location = employeeLocation(employee);
        const department = employeeDepartment(employee);
        if (!locations.has(location)) locations.set(location, new Map());
        const departments = locations.get(location);
        if (!departments.has(department)) departments.set(department, []);
        departments.get(department).push(employee);
    });
    const pageEmployeesByDepartment = new Map();
    pageRecords.forEach(employee => {
        const location = employeeLocation(employee);
        const department = employeeDepartment(employee);
        const departmentKey = `${location}\u0000${department}`;
        if (!pageEmployeesByDepartment.has(departmentKey)) pageEmployeesByDepartment.set(departmentKey, []);
        pageEmployeesByDepartment.get(departmentKey).push(employee);
    });
    if (query) {
        locations.forEach((departments, location) => {
            expandedEmployeeDepartments.add(`location:${location}`);
            departments.forEach((_, department) => {
                expandedEmployeeDepartments.add(`department:${location}\u0000${department}`);
            });
        });
    }
    if (!initializedEmployeeDepartments && locations.size) {
        const [location, departments] = locations.entries().next().value;
        expandedEmployeeDepartments.add(`location:${location}`);
        if (departments.size) {
            expandedEmployeeDepartments.add(`department:${location}\u0000${departments.keys().next().value}`);
        }
        initializedEmployeeDepartments = true;
    }

    employeeTableContainer.replaceChildren();
    if (!pageRecords.length) {
        const empty = document.createElement('p');
        empty.className = 'employee-empty';
        empty.textContent = employeeRecords.length
            ? 'Không tìm thấy nhân viên phù hợp.'
            : 'Chưa có dữ liệu nhân viên. Tải lên file Excel để bắt đầu.';
        employeeTableContainer.appendChild(empty);
    }

    const createEmployeeTable = employees => {
        const scroll = document.createElement('div');
        scroll.className = 'employee-table-scroll';
        const table = document.createElement('table');
        table.className = 'employee-table';
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        ['Trạng thái', 'Mã', 'Họ và tên', 'ID chấm công', 'Chức danh', 'Điện thoại', 'Ngày sinh', 'Giới tính', 'Email', 'Thao tác'].forEach(label => {
            const cell = document.createElement('th');
            cell.textContent = label;
            headerRow.appendChild(cell);
        });
        thead.appendChild(headerRow);
        const tbody = document.createElement('tbody');

        employees.forEach(employee => {
            const row = document.createElement('tr');
            const statusCell = document.createElement('td');
            const status = document.createElement('span');
            const isActive = !employee.status || normalizeEmployeeText(employee.status).includes('dang lam');
            status.className = `employee-status${isActive ? ' employee-status-active' : ' employee-status-inactive'}`;
            status.textContent = employee.status || 'Đang làm việc';
            statusCell.appendChild(status);

            const code = document.createElement('td');
            code.className = 'employee-code';
            code.textContent = employee.code || '—';
            const name = document.createElement('td');
            name.className = 'employee-name';
            const nameStrong = document.createElement('strong');
            appendEmployeeSearchHighlights(nameStrong, employee.name || '—', query);
            name.appendChild(nameStrong);
            const attendance = document.createElement('td');
            attendance.textContent = employee.attendanceId || '—';
            const position = document.createElement('td');
            if (employee.position || employee.positionDetail) {
                if (employee.position) {
                    const positionName = document.createElement('strong');
                    positionName.textContent = employee.position;
                    position.appendChild(positionName);
                }
                if (employee.positionDetail) {
                    const positionDetail = document.createElement('small');
                    positionDetail.textContent = employee.positionDetail;
                    position.appendChild(positionDetail);
                }
            } else {
                position.textContent = '—';
            }
            const phone = document.createElement('td');
            phone.textContent = employee.phone || '—';
            const birthDate = document.createElement('td');
            birthDate.textContent = employee.birthDate ? formatDisplayDate(employee.birthDate).replace(/-/g, '/') : '—';
            const gender = document.createElement('td');
            gender.textContent = employee.gender || '—';
            const email = document.createElement('td');
            email.textContent = employee.email || '—';
            const actions = document.createElement('td');
            actions.className = 'employee-actions';
            const editButton = document.createElement('button');
            editButton.type = 'button';
            editButton.className = 'employee-action-btn';
            editButton.textContent = '✎';
            editButton.setAttribute('aria-label', `Sửa ${employee.name || employee.code}`);
            editButton.addEventListener('click', () => openEmployeeEdit(employee, editButton));
            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.className = 'employee-action-btn employee-delete-btn';
            deleteButton.textContent = '×';
            deleteButton.setAttribute('aria-label', `Xóa ${employee.name || employee.code}`);
            deleteButton.addEventListener('click', () => deleteEmployee(employee));
            actions.append(editButton, deleteButton);
            row.append(statusCell, code, name, attendance, position, phone, birthDate, gender, email, actions);
            tbody.appendChild(row);
        });
        table.append(thead, tbody);
        scroll.appendChild(table);
        return scroll;
    };

    locations.forEach((departments, location) => {
        const locationKey = `location:${location}`;
        const locationGroup = document.createElement('section');
        locationGroup.className = 'employee-location-group';
        const locationHeader = document.createElement('button');
        locationHeader.type = 'button';
        locationHeader.className = 'employee-department-heading employee-location-heading';
        locationHeader.setAttribute('aria-expanded', String(expandedEmployeeDepartments.has(locationKey)));
        const locationName = document.createElement('span');
        locationName.className = 'employee-department-name';
        locationName.textContent = `${expandedEmployeeDepartments.has(locationKey) ? '▾' : '▸'} ${location}`;
        const locationCount = document.createElement('span');
        locationCount.className = 'employee-department-count';
        const totalInLocation = [...departments.values()].reduce((total, employees) => total + employees.length, 0);
        locationCount.textContent = `${totalInLocation} nhân viên`;
        locationHeader.append(locationName, locationCount);
        locationHeader.addEventListener('click', () => {
            if (expandedEmployeeDepartments.has(locationKey)) expandedEmployeeDepartments.delete(locationKey);
            else {
                expandedEmployeeDepartments.add(locationKey);
                const firstMatchingEmployee = filtered.findIndex(employee => employeeLocation(employee) === location);
                if (firstMatchingEmployee >= 0 &&
                    (firstMatchingEmployee < startIndex || firstMatchingEmployee >= startIndex + employeesPerPage)) {
                    employeePage = Math.floor(firstMatchingEmployee / employeesPerPage) + 1;
                }
            }
            renderEmployees();
        });
        locationGroup.appendChild(locationHeader);

        if (expandedEmployeeDepartments.has(locationKey)) {
            departments.forEach((employees, department) => {
                const departmentKey = `department:${location}\u0000${department}`;
                const currentPageEmployees = pageEmployeesByDepartment.get(`${location}\u0000${department}`) || [];
                const departmentGroup = document.createElement('section');
                departmentGroup.className = 'employee-department-group';
                const departmentHeader = document.createElement('button');
                departmentHeader.type = 'button';
                departmentHeader.className = 'employee-department-heading employee-subdepartment-heading';
                departmentHeader.setAttribute('aria-expanded', String(expandedEmployeeDepartments.has(departmentKey)));
                const departmentName = document.createElement('span');
                departmentName.className = 'employee-department-name';
                departmentName.textContent = `${expandedEmployeeDepartments.has(departmentKey) ? '▾' : '▸'} ${department}`;
                const departmentCount = document.createElement('span');
                departmentCount.className = 'employee-department-count';
                departmentCount.textContent = `${employees.length} nhân viên`;
                departmentHeader.append(departmentName, departmentCount);
                departmentHeader.addEventListener('click', () => {
                    if (expandedEmployeeDepartments.has(departmentKey)) expandedEmployeeDepartments.delete(departmentKey);
                    else {
                        expandedEmployeeDepartments.add(departmentKey);
                        const firstMatchingEmployee = filtered.findIndex(employee =>
                            employeeLocation(employee) === location && employeeDepartment(employee) === department
                        );
                        if (firstMatchingEmployee >= 0 &&
                            (firstMatchingEmployee < startIndex || firstMatchingEmployee >= startIndex + employeesPerPage)) {
                            employeePage = Math.floor(firstMatchingEmployee / employeesPerPage) + 1;
                        }
                    }
                    renderEmployees();
                });
                departmentGroup.appendChild(departmentHeader);
                if (expandedEmployeeDepartments.has(departmentKey)) {
                    if (currentPageEmployees.length) {
                        departmentGroup.appendChild(createEmployeeTable(currentPageEmployees));
                    } else {
                        const pageMessage = document.createElement('p');
                        pageMessage.className = 'employee-empty employee-page-hint';
                        pageMessage.textContent = 'Danh sách của đơn vị này nằm ở trang khác.';
                        departmentGroup.appendChild(pageMessage);
                    }
                }
                locationGroup.appendChild(departmentGroup);
            });
        }
        employeeTableContainer.appendChild(locationGroup);
    });

    employeesCount.textContent = `${filtered.length} nhân viên`;
    renderEmployeePagination(filtered.length, pageCount);
}

async function loadEmployees() {
    if (!isAdmin()) return;
    try {
        const snapshot = await get(employeesRef());
        employeeRecords = [];
        if (snapshot.exists()) {
            snapshot.forEach(child => {
                const employee = child.val();
                if (employee && typeof employee === 'object') {
                    employeeRecords.push({ ...employee, key: child.key });
                }
            });
        }
        employeeRecords.sort(employeeComparator);
        updateEmployeeDepartmentFilter();
        renderEmployees();
    } catch (error) {
        console.error('Lỗi tải danh sách nhân viên:', error);
        employeesCount.textContent = 'Không thể tải danh sách nhân viên';
        employeeTableContainer.replaceChildren();
        const message = document.createElement('p');
        message.className = 'employee-empty employee-error';
        message.textContent = 'Không thể tải dữ liệu. Vui lòng thử tải lại.';
        employeeTableContainer.appendChild(message);
        await showCustomAlert(`Không thể tải danh sách nhân viên: ${error?.message || String(error)}`);
    }
}

function updateEmployeeDepartmentFilter() {
    const departments = [...new Set(employeeRecords
        .filter(employeeMatchesSelectedUnit)
        .map(employeeDepartment))]
        .sort((a, b) => a.localeCompare(b, 'vi'));
    const currentDepartment = employeeDepartmentFilter.value;
    employeeDepartmentFilter.replaceChildren(new Option('Tên bộ phận', ''));
    departments.forEach(department => employeeDepartmentFilter.add(new Option(department, department)));
    employeeDepartmentFilter.value = departments.includes(currentDepartment) ? currentDepartment : '';
}

function openEmployeeEdit(employee, trigger) {
    employeeEditReturnFocus = trigger;
    document.getElementById('employeeEditKey').value = employee.key;
    document.getElementById('employeeEditCode').value = employee.code || '';
    document.getElementById('employeeEditName').value = employee.name || '';
    document.getElementById('employeeEditLocation').value = employeeLocation(employee);
    document.getElementById('employeeEditDepartment').value = employeeDepartment(employee);
    document.getElementById('employeeEditAttendanceId').value = employee.attendanceId || '';
    document.getElementById('employeeEditPosition').value = employee.position || '';
    document.getElementById('employeeEditPositionDetail').value = employee.positionDetail || '';
    document.getElementById('employeeEditPhone').value = employee.phone || '';
    document.getElementById('employeeEditBirthDate').value = employee.birthDate || '';
    document.getElementById('employeeEditGender').value = employee.gender || '';
    document.getElementById('employeeEditEmail').value = employee.email || '';
    document.getElementById('employeeEditStatus').value = employee.status || 'Đang làm việc';
    employeeEditModal.classList.add('show');
    employeeEditModal.setAttribute('aria-hidden', 'false');
    document.getElementById('employeeEditCode').focus();
}

async function deleteEmployee(employee) {
    if (!isAdmin()) {
        await showCustomAlert('Bạn không có quyền xóa nhân viên.');
        return;
    }
    if (!await showCustomConfirm('Bạn có chắc muốn xóa nhân viên này không? Lịch NB - IT của nhân viên sẽ được giữ lại và tự liên kết lại khi nhân viên được thêm lại với cùng mã.')) return;
    showLoading();
    try {
        await remove(employeesRef(employee.key));
        employeeRecords = employeeRecords.filter(record => record.key !== employee.key);
        employeeTaskOptionsLoaded = false;
        renderEmployees();
    } catch (error) {
        console.error('Lỗi xóa nhân viên:', error);
        await showCustomAlert(`Không thể xóa nhân viên: ${error?.message || String(error)}`);
    } finally {
        hideLoading();
    }
}

async function importEmployeesWorkbook(file) {
    if (!isAdmin()) {
        await showCustomAlert('Bạn không có quyền tải lên danh sách nhân viên.');
        return;
    }
    showLoading();
    uploadEmployeesBtn.disabled = true;
    try {
        const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: false });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        if (!worksheet) throw new Error('File Excel không có trang tính.');
        const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '', raw: true });
        if (!rows.length) throw new Error('File không có dòng dữ liệu nhân viên.');

        const aliases = {
            code: ['ma', 'manv', 'manhanvien', 'employeeid', 'employeecode', 'code', 'maso'],
            name: ['hovaten', 'tennhanvien', 'hoten', 'name', 'fullname', 'employeename'],
            location: ['noilamviec', 'workplace', 'location', 'vanphong'],
            attendanceId: ['idchamcong', 'machamcong', 'attendanceid', 'attendancecode'],
            position: ['chucdanh', 'chucvu', 'position', 'title'],
            positionDetail: ['chucdanhchitiet', 'chucvuchitiet', 'positiondetail', 'detailedposition'],
            phone: ['dienthoai', 'sodienthoai', 'phone', 'phonenumber', 'mobile'],
            birthDate: ['ngaysinh', 'birthday', 'birthdate', 'dateofbirth'],
            gender: ['gioitinh', 'gender', 'sex'],
            email: ['email', 'emailcongty'],
            department: ['donvi', 'phongban', 'donviphongban', 'tenbophanhientai', 'department', 'unit'],
            status: ['trangthai', 'status', 'tinhtrang']
        };
        const headers = rows[0].map(normalizeEmployeeText).map(header => header.replace(/[^a-z0-9]/g, ''));
        const columnIndexes = Object.fromEntries(Object.entries(aliases).map(([field, names]) => [
            field,
            headers.findIndex(header => names.includes(header))
        ]));
        const firstRowName = String(rows[0][0] ?? '').trim();
        const firstRowAttendanceId = String(rows[0][2] ?? '').trim();
        const isHeaderlessEmployeeExport = columnIndexes.code < 0 &&
            columnIndexes.name < 0 &&
            /^[\p{L}][\p{L}\s.'-]+$/u.test(firstRowName) &&
            /^\d[\d.,\s]*$/.test(firstRowAttendanceId);
        const importColumns = isHeaderlessEmployeeExport
            ? {
                code: -1,
                name: 0,
                location: 1,
                attendanceId: 2,
                department: 3,
                position: 4,
                positionDetail: 5,
                phone: 6,
                birthDate: 7,
                gender: -1,
                email: -1,
                status: -1
            }
            : columnIndexes;
        if (!isHeaderlessEmployeeExport && (columnIndexes.code < 0 || columnIndexes.name < 0)) {
            throw new Error('Không nhận diện được cột Mã nhân viên và Họ và tên trong dòng tiêu đề.');
        }

        const importedByCode = new Map();
        let skipped = 0;
        const dataRows = isHeaderlessEmployeeExport ? rows : rows.slice(1);
        if (!dataRows.length) throw new Error('File không có dòng dữ liệu nhân viên.');
        dataRows.forEach(row => {
            const getCell = field => {
                const index = importColumns[field];
                return index >= 0 ? row[index] : '';
            };
            const attendanceId = String(getCell('attendanceId') ?? '').trim();
            const code = String(getCell('code') ?? '').trim() ||
                (isHeaderlessEmployeeExport
                    ? `HDE-${attendanceId.replace(/[^\d]/g, '')}`
                    : '');
            const name = String(getCell('name') ?? '').trim();
            if (!code || !name) {
                if (row.some(value => String(value ?? '').trim())) skipped += 1;
                return;
            }
            const birthDateValue = normalizeEmployeeDate(getCell('birthDate'));
            const employee = {
                code,
                name,
                location: String(getCell('location') ?? '').trim() || 'Chưa phân loại',
                attendanceId: attendanceId.replace(/[.,\s]/g, ''),
                position: String(getCell('position') ?? '').trim(),
                positionDetail: String(getCell('positionDetail') ?? '').trim(),
                phone: String(getCell('phone') ?? '').trim(),
                birthDate: birthDateValue,
                gender: String(getCell('gender') ?? '').trim(),
                email: String(getCell('email') ?? '').trim(),
                department: String(getCell('department') ?? '').trim() || 'Chưa phân loại',
                status: String(getCell('status') ?? '').trim() || 'Đang làm việc'
            };
            importedByCode.set(normalizeEmployeeText(code), employee);
        });
        if (!importedByCode.size) throw new Error('Không tìm thấy nhân viên hợp lệ để tải lên.');
        if (importedByCode.size > 20000) throw new Error('Mỗi lần chỉ được tải lên tối đa 20.000 nhân viên.');

        const snapshot = await get(employeesRef());
        const existingKeysByCode = new Map();
        if (snapshot.exists()) {
            snapshot.forEach(child => {
                const employee = child.val();
                if (employee?.code) existingKeysByCode.set(normalizeEmployeeText(employee.code), child.key);
            });
        }
        const updates = {};
        let added = 0;
        let updated = 0;
        const now = Date.now();
        importedByCode.forEach((employee, normalizedCode) => {
            const existingKey = existingKeysByCode.get(normalizedCode);
            const key = existingKey || push(employeesRef()).key;
            if (!key) throw new Error(`Không thể tạo mã dữ liệu cho nhân viên ${employee.code}.`);
            if (existingKey) {
                updated += 1;
                const existing = snapshot.child(existingKey).val() || {};
                employee.createdAt = existing.createdAt || now;
                if (importColumns.status < 0) employee.status = existing.status || employee.status;
            } else {
                added += 1;
                employee.createdAt = now;
            }
            employee.updatedAt = now;
            updates[`employees/${key}`] = employee;
        });

        await update(ref(db), updates);
        employeeTaskOptionsLoaded = false;
        employeePage = 1;
        expandedEmployeeDepartments.clear();
        initializedEmployeeDepartments = false;
        await loadEmployees();
        await showCustomAlert(`Đã tải lên ${added} nhân viên mới và cập nhật ${updated} nhân viên.${skipped ? ` Bỏ qua ${skipped} dòng thiếu mã hoặc họ tên.` : ''}`);
    } catch (error) {
        console.error('Lỗi tải file Excel nhân viên:', error);
        await showCustomAlert(`Không thể tải file Excel: ${error?.message || String(error)}`);
    } finally {
        uploadEmployeesBtn.disabled = false;
        hideLoading();
        employeesFileInput.value = '';
    }
}

function initializeEmployeeDirectory() {
    setupEmployeeAutocomplete(employeeUnitFilter, 'employeeDirectoryUnit');
    employeeUnitFilter.addEventListener('input', () => {
        if (employeeUnitFilter.value === employeeSelectedUnit) return;
        employeeSelectedUnit = '';
        employeeSelectedUnitType = '';
        employeePage = 1;
        updateEmployeeDepartmentFilter();
        renderEmployees();
    });
    employeeUnitFilter.addEventListener('blur', () => {
        if (employeeUnitFilter.value !== employeeSelectedUnit) {
            employeeUnitFilter.value = employeeSelectedUnit;
        }
    });
    employeeSearch.addEventListener('input', () => {
        employeePage = 1;
        renderEmployees();
    });
    employeeDepartmentFilter.addEventListener('change', () => {
        employeePage = 1;
        const selectedDepartment = employeeDepartmentFilter.value;
        if (selectedDepartment) {
            employeeRecords
                .filter(employee =>
                    employeeMatchesSelectedUnit(employee) &&
                    employeeDepartment(employee) === selectedDepartment
                )
                .forEach(employee => {
                    const location = employeeLocation(employee);
                    expandedEmployeeDepartments.add(`location:${location}`);
                    expandedEmployeeDepartments.add(`department:${location}\u0000${selectedDepartment}`);
                });
        }
        renderEmployees();
    });
    employeePageSizeSelect.addEventListener('change', () => {
        employeesPerPage = Number(employeePageSizeSelect.value);
        employeePage = 1;
        renderEmployees();
    });
    uploadEmployeesBtn.addEventListener('click', () => employeesFileInput.click());
    employeesFileInput.addEventListener('change', () => {
        const file = employeesFileInput.files[0];
        if (file) importEmployeesWorkbook(file);
    });
    deleteAllEmployeesBtn.addEventListener('click', async () => {
        if (!isAdmin()) {
            await showCustomAlert('Bạn không có quyền xóa danh sách nhân viên.');
            return;
        }
        if (!employeeRecords.length) {
            await showCustomAlert('Danh sách nhân viên hiện đang trống.');
            return;
        }
        const confirmed = await showCustomConfirm(`Xóa toàn bộ ${employeeRecords.length} nhân viên? Thao tác này không thể hoàn tác. Lịch NB - IT vẫn được giữ lại và tự liên kết lại khi tải danh sách nhân viên mới có cùng mã.`);
        if (!confirmed) return;
        showLoading();
        deleteAllEmployeesBtn.disabled = true;
        try {
            await remove(employeesRef());
            employeeRecords = [];
            employeeTaskOptionsLoaded = false;
            employeePage = 1;
            expandedEmployeeDepartments.clear();
            initializedEmployeeDepartments = false;
            employeeSearch.value = '';
            employeeSelectedUnit = '';
            employeeSelectedUnitType = '';
            employeeUnitFilter.value = '';
            employeeDepartmentFilter.value = '';
            employeeDepartmentFilter.replaceChildren(new Option('Tên bộ phận', ''));
            renderEmployees();
        } catch (error) {
            console.error('Lỗi xóa toàn bộ nhân viên:', error);
            await showCustomAlert(`Không thể xóa danh sách nhân viên: ${error?.message || String(error)}`);
        } finally {
            deleteAllEmployeesBtn.disabled = false;
            hideLoading();
        }
    });
    employeesBackBtn.addEventListener('click', () => {
        closeMenuDetailModal(document.getElementById('employeesModal'), false);
        sideMenuPanel.classList.add('show');
        syncMenuToggleVisibility();
        const menuButton = sideMenuPanel.querySelector('[data-menu-modal="employeesModal"]');
        if (menuButton) menuButton.focus();
    });
    employeeEditForm.addEventListener('submit', async event => {
        event.preventDefault();
        if (!isAdmin()) {
            await showCustomAlert('Bạn không có quyền chỉnh sửa nhân viên.');
            return;
        }
        const key = document.getElementById('employeeEditKey').value;
        const employee = {
            code: document.getElementById('employeeEditCode').value.trim(),
            name: document.getElementById('employeeEditName').value.trim(),
            location: document.getElementById('employeeEditLocation').value.trim(),
            department: document.getElementById('employeeEditDepartment').value.trim(),
            attendanceId: document.getElementById('employeeEditAttendanceId').value.trim(),
            position: document.getElementById('employeeEditPosition').value.trim(),
            positionDetail: document.getElementById('employeeEditPositionDetail').value.trim(),
            phone: document.getElementById('employeeEditPhone').value.trim(),
            birthDate: document.getElementById('employeeEditBirthDate').value,
            gender: document.getElementById('employeeEditGender').value,
            email: document.getElementById('employeeEditEmail').value.trim(),
            status: document.getElementById('employeeEditStatus').value
        };
        if (!employee.code || !employee.name || !employee.location || !employee.department) {
            await showCustomAlert('Mã nhân viên, họ tên, nơi làm việc và bộ phận là bắt buộc.');
            return;
        }
        const duplicate = employeeRecords.find(record =>
            record.key !== key && normalizeEmployeeText(record.code) === normalizeEmployeeText(employee.code)
        );
        if (duplicate) {
            await showCustomAlert(`Mã nhân viên ${employee.code} đã tồn tại.`);
            return;
        }

        showLoading();
        try {
            const existing = employeeRecords.find(record => record.key === key);
            employee.createdAt = existing?.createdAt || Date.now();
            employee.updatedAt = Date.now();
            await update(employeesRef(key), employee);
            employeeTaskOptionsLoaded = false;
            await loadEmployees();
            closeMenuDetailModal(employeeEditModal, false);
            await showCustomAlert('Đã cập nhật thông tin nhân viên.');
        } catch (error) {
            console.error('Lỗi cập nhật nhân viên:', error);
            await showCustomAlert(`Không thể cập nhật nhân viên: ${error?.message || String(error)}`);
        } finally {
            hideLoading();
        }
    });
    document.getElementById('cancelEmployeeEditBtn').addEventListener('click', () => {
        closeMenuDetailModal(employeeEditModal, false);
        if (employeeEditReturnFocus?.isConnected) employeeEditReturnFocus.focus();
    });
}

initializeEmployeeDirectory();

const scheduleImportFields = {
    storeVisit: {
        date: ['ngay', 'ngaylich', 'date', 'scheduledate'],
        time: ['gio', 'thoigian', 'time'],
        content: ['noidungxuly', 'noidung', 'content', 'location'],
        unit: ['donvi', 'cuahang', 'donvicuahang', 'department', 'unit', 'store'],
        assignee: ['nguoithuchien', 'nguoiphutrach', 'assignee', 'personincharge'],
        status: ['trangthai', 'status'],
        note: ['ghichu', 'note']
    },
    maintenance: {
        startDate: ['tungay', 'ngaybatdau', 'startdate', 'fromdate', 'ngay'],
        endDate: ['denngay', 'ngayketthuc', 'enddate', 'todate'],
        dueDate: ['ngaydenhan', 'denhan', 'duedate'],
        content: ['noidungbaotri', 'noidung', 'maintenancecontent', 'content'],
        equipment: ['doituong', 'doituongthietbi', 'thietbi', 'hethong', 'equipment', 'object'],
        unit: ['donviphongban', 'donvi', 'phongban', 'department', 'unit'],
        assignee: ['nguoithuchien', 'nguoiphutrach', 'assignee', 'personincharge'],
        cycle: ['chuky', 'cycle', 'period'],
        status: ['trangthai', 'status'],
        result: ['ketqua', 'result'],
        note: ['ghichu', 'note'],
        link: ['lienket', 'link', 'evidence', 'evidenceurl']
    }
};

function normalizeScheduleImportDate(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        const date = `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
        return isValidYmd(date) ? date : '';
    }
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
        const parsed = XLSX.SSF.parse_date_code(value);
        if (parsed) {
            const date = `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`;
            return isValidYmd(date) ? date : '';
        }
    }
    const normalized = normalizeDateString(value);
    return normalized && isValidYmd(normalized) ? normalized : '';
}

function normalizeScheduleImportTime(value) {
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value < 1) {
        const minutes = Math.round(value * 24 * 60) % (24 * 60);
        return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    }
    const time = String(value ?? '').trim();
    const hourSuffixMatch = time.match(/^(\d{1,2})\s*h(?:\s*([0-5]\d))?$/i);
    if (hourSuffixMatch && Number(hourSuffixMatch[1]) <= 23) {
        return `${String(Number(hourSuffixMatch[1])).padStart(2, '0')}:${hourSuffixMatch[2] || '00'}`;
    }
    const match = time.match(/^(\d{1,2}):([0-5]\d)(?::[0-5]\d)?$/);
    if (!match || Number(match[1]) > 23) return '';
    return `${String(Number(match[1])).padStart(2, '0')}:${match[2]}`;
}

function getScheduleImportStatus(value, type) {
    const normalized = normalizeEmployeeText(value).replace(/\s+/g, ' ').trim();
    if (!normalized) return type === 'maintenance' ? 'Đã lên lịch' : 'Chưa bắt đầu';
    const statuses = type === 'maintenance'
        ? [
            [['chua bat dau', 'chua xu ly', 'da len lich', 'len lich', 'scheduled', 'pending'], 'Đã lên lịch'],
            [['dang bao tri', 'dang thuc hien', 'dang xu ly', 'in progress'], 'Đang bảo trì'],
            [['hoan thanh', 'da xu ly', 'da hoan tat', 'completed', 'done'], 'Hoàn thành'],
            [['cham tien do', 'can chu y', 'delayed', 'overdue', 'attention'], 'Cần chú ý'],
            [['cho', 'waiting', 'wait'], 'Chờ'],
            [['da huy', 'cancelled', 'canceled'], 'Đã hủy']
        ]
        : [
            [['chua bat dau', 'chua xu ly', 'pending'], 'Chưa bắt đầu'],
            [['dang thuc hien', 'dang xu ly', 'in progress'], 'Đang thực hiện'],
            [['cham tien do', 'delayed', 'overdue'], 'Chậm tiến độ'],
            [['da len lich', 'scheduled'], 'Đã lên lịch'],
            [['hoan thanh', 'da xu ly', 'completed', 'done'], 'Hoàn thành'],
            [['cho', 'waiting', 'wait'], 'Chờ'],
            [['da huy', 'cancelled', 'canceled'], 'Đã hủy']
        ];
    const match = statuses.find(([aliases]) => aliases.includes(normalized));
    return match ? match[1] : null;
}

function parseScheduleImportRows(rows, type) {
    if (!Array.isArray(rows) || rows.length < 2) {
        throw new Error('File Excel cần có dòng tiêu đề và ít nhất một dòng dữ liệu.');
    }
    const aliases = scheduleImportFields[type];
    const headerIndexes = new Map();
    rows[0].forEach((header, index) => {
        const normalized = normalizeEmployeeText(header).replace(/[^a-z0-9]/g, '');
        if (normalized) headerIndexes.set(normalized, index);
    });
    const columnIndexes = Object.fromEntries(Object.entries(aliases).map(([field, names]) => [
        field,
        names.map(name => headerIndexes.get(name)).find(index => index !== undefined) ?? -1
    ]));
    const requiredFields = type === 'maintenance'
        ? ['startDate', 'endDate', 'content', 'equipment', 'unit', 'assignee', 'cycle']
        : ['date', 'time', 'content', 'unit', 'assignee'];
    const missingHeaders = requiredFields.filter(field => columnIndexes[field] < 0);
    if (missingHeaders.length) {
        const labels = {
            date: 'Ngày',
            time: 'Giờ',
            startDate: 'Từ ngày',
            endDate: 'Đến ngày',
            content: type === 'maintenance' ? 'Nội dung bảo trì' : 'Nội dung xử lý',
            equipment: 'Đối tượng / thiết bị',
            unit: 'Đơn vị / cửa hàng',
            assignee: 'Người thực hiện',
            cycle: 'Chu kỳ'
        };
        throw new Error(`Thiếu cột bắt buộc: ${missingHeaders.map(field => labels[field]).join(', ')}.`);
    }

    const imported = [];
    const rowErrors = [];
    let previousStoreVisitDate = '';
    for (const [index, row] of rows.slice(1).entries()) {
        if (!row.some(value => String(value ?? '').trim())) continue;
        const getCell = field => columnIndexes[field] >= 0 ? row[columnIndexes[field]] : '';
        const excelRow = index + 2;
        const unit = String(getCell('unit') ?? '').trim();
        const assignee = String(getCell('assignee') ?? '').trim();
        const content = String(getCell('content') ?? '').trim();
        const status = getScheduleImportStatus(getCell('status'), type);
        const link = String(getCell('link') ?? '').trim();
        const record = {
            type,
            content,
            unit,
            assignee,
            status,
            note: String(getCell('note') ?? '').trim(),
            createdAt: Date.now(),
            updatedAt: Date.now()
        };

        if (type === 'maintenance') {
            const rawDueDate = getCell('dueDate');
            const hasDueDate = String(rawDueDate ?? '').trim() !== '';
            const hasStartDate = String(getCell('startDate') ?? '').trim() !== '';
            const hasEndDate = String(getCell('endDate') ?? '').trim() !== '';
            const cycleOptions = ['Hàng tuần', 'Hàng tháng', 'Hàng quý', '6 tháng', 'Hàng năm', 'Không định kỳ'];
            const rawCycle = String(getCell('cycle') ?? '').trim();
            record.startDate = normalizeScheduleImportDate(getCell('startDate'));
            record.endDate = normalizeScheduleImportDate(getCell('endDate'));
            record.date = record.startDate;
            record.dueDate = hasDueDate ? normalizeScheduleImportDate(rawDueDate) : '';
            record.maintenanceContent = content;
            record.equipment = String(getCell('equipment') ?? '').trim();
            record.cycle = cycleOptions.find(option => normalizeEmployeeText(option) === normalizeEmployeeText(rawCycle)) || rawCycle;
            record.result = String(getCell('result') ?? '').trim();
            record.location = unit;
            record.link = link;
            if (link) {
                try {
                    const parsedLink = new URL(link);
                    if (!['http:', 'https:'].includes(parsedLink.protocol)) throw new Error('invalid protocol');
                } catch {
                    rowErrors.push(`Dòng ${excelRow}: liên kết phải bắt đầu bằng http:// hoặc https://.`);
                }
            }
            const datesOptional = scheduleAllowsMissingDate(status);
            if ((hasStartDate && !record.startDate) || (hasEndDate && !record.endDate) ||
                (!record.startDate && !record.endDate && !datesOptional) ||
                Boolean(record.startDate) !== Boolean(record.endDate) ||
                (record.startDate && (!isValidYmd(record.startDate) || !isValidYmd(record.endDate) || record.endDate < record.startDate)) ||
                (hasDueDate && (!record.dueDate || !isValidYmd(record.dueDate) ||
                    (record.startDate && record.dueDate < record.startDate)))) {
                rowErrors.push(`Dòng ${excelRow}: ngày bắt đầu, ngày kết thúc hoặc ngày đến hạn không hợp lệ.`);
            }
            if (!record.equipment) rowErrors.push(`Dòng ${excelRow}: cần nhập đối tượng / thiết bị.`);
            if (!cycleOptions.includes(record.cycle)) rowErrors.push(`Dòng ${excelRow}: chu kỳ bảo trì không hợp lệ.`);
        } else {
            const rawDate = getCell('date');
            const hasDate = String(rawDate ?? '').trim() !== '';
            const datesOptional = scheduleAllowsMissingDate(status);
            const parsedDate = hasDate
                ? normalizeScheduleImportDate(rawDate)
                : datesOptional ? '' : previousStoreVisitDate;
            record.date = parsedDate;
            if (parsedDate) previousStoreVisitDate = parsedDate;
            const rawTime = getCell('time');
            const hasTime = rawTime !== null && rawTime !== undefined && String(rawTime).trim() !== '';
            record.time = normalizeScheduleImportTime(rawTime);
            record.location = content;
            if ((hasDate && !record.date) || (hasTime && !record.time) ||
                (!record.date && !datesOptional) ||
                (record.date && !isValidYmd(record.date)) ||
                (!record.time && !datesOptional) ||
                (record.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(record.time))) {
                rowErrors.push(`Dòng ${excelRow}: ngày hoặc giờ không hợp lệ.`);
            }
        }

        if (!unit || !assignee || !content) {
            rowErrors.push(`Dòng ${excelRow}: cần nhập nội dung, đơn vị và người thực hiện.`);
        }
        if (parseScheduleAssignees(assignee).length > 5) {
            rowErrors.push(`Dòng ${excelRow}: chỉ được nhập tối đa 5 người thực hiện.`);
        }
        if (!status) {
            rowErrors.push(`Dòng ${excelRow}: trạng thái không hợp lệ.`);
        }
        imported.push(record);
    }
    if (!imported.length) throw new Error('Không tìm thấy dòng dữ liệu hợp lệ trong file.');
    if (imported.length > 1000) throw new Error('Mỗi lần chỉ được nhập tối đa 1.000 lịch.');
    if (rowErrors.length) {
        const displayedErrors = rowErrors.slice(0, 8).join('\n');
        const remaining = rowErrors.length - 8;
        throw new Error(`Không thể nhập do có lỗi:\n${displayedErrors}${remaining > 0 ? `\n... và ${remaining} lỗi khác.` : ''}`);
    }
    return imported;
}

async function exportScheduleWorkbook(type) {
    if (!isAdmin()) throw new Error('Bạn không có quyền xuất lịch.');
    const requestUserId = getCurrentUserId();
    if (!requestUserId) throw new Error('Không xác định được tài khoản đang đăng nhập.');

    const snapshot = await get(scheduleRef());
    if (requestUserId !== getCurrentUserId()) throw new Error('Tài khoản đã thay đổi. Vui lòng thử xuất lại.');
    const records = [];
    if (snapshot.exists()) {
        snapshot.forEach(yearSnapshot => {
            yearSnapshot.forEach(monthSnapshot => {
                monthSnapshot.forEach(daySnapshot => {
                    const date = `${yearSnapshot.key}-${String(monthSnapshot.key).padStart(2, '0')}-${String(daySnapshot.key).padStart(2, '0')}`;
                    if (!isValidYmd(date)) return;
                    daySnapshot.forEach(scheduleSnapshot => {
                        const schedule = scheduleSnapshot.val();
                        if (schedule && typeof schedule === 'object' && schedule.type === type) {
                            records.push({
                                ...schedule,
                                id: scheduleSnapshot.key,
                                date: typeof schedule.date === 'string' ? schedule.date : date
                            });
                        }
                    });
                });
            });
        });
    }
    records.sort((first, second) =>
        first.date.localeCompare(second.date) ||
        String(first.time || '07:00').localeCompare(String(second.time || '07:00')) ||
        Number(first.createdAt || 0) - Number(second.createdAt || 0)
    );
    if (!records.length) {
        await showCustomAlert(type === 'maintenance' ? 'Chưa có lịch bảo trì để xuất.' : 'Chưa có lịch đi cửa hàng để xuất.');
        return;
    }

    const statusLabels = type === 'maintenance'
        ? {
            'Đã lên lịch': 'ĐÃ LÊN LỊCH',
            'Đang bảo trì': 'ĐANG BẢO TRÌ',
            'Hoàn thành': 'ĐÃ HOÀN TẤT',
            'Cần chú ý': 'CẦN CHÚ Ý',
            'Chờ': 'CHỜ',
            'Đã hủy': 'ĐÃ HỦY',
            'Chưa bắt đầu': 'ĐÃ LÊN LỊCH',
            'Đang thực hiện': 'ĐANG BẢO TRÌ'
        }
        : {
            'Chưa bắt đầu': 'CHƯA XỬ LÝ',
            'Đã lên lịch': 'ĐÃ LÊN LỊCH',
            'Đang thực hiện': 'ĐANG XỬ LÝ',
            'Chậm tiến độ': 'CHẬM TIẾN ĐỘ',
            'Hoàn thành': 'ĐÃ XỬ LÝ',
            'Chờ': 'CHỜ',
            'Đã hủy': 'ĐÃ HỦY'
        };
    const formatExcelDate = value => {
        if (!isValidYmd(value)) return '';
        const [year, month, day] = value.split('-').map(Number);
        return new Date(year, month - 1, day);
    };
    const headers = type === 'maintenance'
        ? ['STT', 'Đơn vị', 'Từ ngày', 'Đến ngày', 'Người thực hiện', 'Trạng thái', 'Nội dung bảo trì', 'Đối tượng / thiết bị', 'Chu kỳ', 'Ngày đến hạn', 'Kết quả', 'Ghi chú', 'Bằng chứng', 'Liên kết']
        : ['Ngày', 'Giờ', 'Nội dung xử lý', 'Đơn vị', 'Người thực hiện', 'Trạng thái', 'Ghi chú'];
    const rows = records.map((schedule, index) => type === 'maintenance'
        ? [
            index + 1,
            schedule.unit || schedule.location || '',
            formatExcelDate(schedule.startDate || schedule.date),
            formatExcelDate(schedule.endDate || schedule.date),
            schedule.assignee || '',
            statusLabels[schedule.status] || statusLabels['Đã lên lịch'],
            schedule.maintenanceContent || schedule.content || '',
            schedule.equipment || '',
            schedule.cycle || '',
            formatExcelDate(schedule.dueDate),
            schedule.result || '',
            schedule.note || '',
            schedule.evidenceName || schedule.evidenceUrl || '',
            schedule.link || ''
        ]
        : [
            formatExcelDate(schedule.date),
            schedule.time || '',
            schedule.content || '',
            schedule.unit || schedule.location || '',
            schedule.assignee || '',
            statusLabels[schedule.status] || statusLabels['Chưa bắt đầu'],
            schedule.note || ''
        ]);
    const workbook = new ExcelJS.Workbook();
    const worksheet = addExportWorksheet(
        workbook,
        type === 'maintenance' ? 'Lịch bảo trì' : 'Lịch cửa hàng',
        headers,
        rows
    );
    (type === 'maintenance' ? [3, 4, 10] : [1]).forEach(column => {
        worksheet.getColumn(column).numFmt = 'dd-mm-yyyy';
    });
    const now = new Date();
    const dateSuffix = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const fileName = type === 'maintenance'
        ? `lich-bao-tri_${dateSuffix}.xlsx`
        : `lich-cua-hang_${dateSuffix}.xlsx`;
    await downloadTaskWorkbook(workbook, fileName);
}

async function importScheduleWorkbook(file, type) {
    if (!isAdmin()) throw new Error('Bạn không có quyền tải lịch lên.');
    if (!file) throw new Error('Vui lòng chọn file Excel.');
    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) throw new Error('Chỉ hỗ trợ file .xlsx, .xls hoặc .csv.');
    if (file.size > 10 * 1024 * 1024) throw new Error('File không được vượt quá 10 MB.');
    const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!worksheet) throw new Error('File Excel không có trang tính.');
    const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '', raw: true });
    const records = parseScheduleImportRows(rows, type);
    const typeLabel = type === 'maintenance' ? 'lịch bảo trì' : 'lịch đi cửa hàng';
    if (!await showCustomConfirm(`Sẽ thêm ${records.length} ${typeLabel}. Dữ liệu hiện có sẽ được giữ nguyên. Bạn muốn tiếp tục?`)) return;

    const userId = getCurrentUserId();
    if (!userId) throw new Error('Không xác định được tài khoản đang đăng nhập.');
    const updates = {};
    records.forEach(record => {
        const storageDate = record.date || getTodayString();
        const [year, month, day] = storageDate.split('-');
        const id = push(scheduleRef(year, month, day)).key;
        if (!id) throw new Error('Không thể tạo mã cho một trong các lịch cần nhập.');
        updates[`storeMaintenanceSchedules/${userId}/${year}/${month}/${day}/${id}`] = record;
    });
    await update(ref(db), updates);
    await loadScheduleList();
    await showCustomAlert(`Đã nhập thành công ${records.length} ${typeLabel}.`);
}

if (scheduleForm) {
    scheduleStatusPickerSync = initializeScheduleStatusPicker();
    scheduleDateInput.value = getTodayString();
    maintenanceStartDateInput.value = getTodayString();
    maintenanceEndDateInput.value = getTodayString();
    scheduleStatusInput.addEventListener('change', syncScheduleDateRequirements);
    syncScheduleDateRequirements();
    scheduleForm.addEventListener('submit', async event => {
        event.preventDefault();
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý lịch.'); return; }

        const isMaintenance = activeScheduleType === 'maintenance';
        const date = isMaintenance ? maintenanceStartDateInput.value : scheduleDateInput.value;
        const endDate = isMaintenance ? maintenanceEndDateInput.value : date;
        const dueDate = isMaintenance ? maintenanceDueDateInput.value : '';
        const time = isMaintenance ? '' : scheduleTimeInput.value;
        const content = isMaintenance ? maintenanceContentInput.value.trim() : scheduleLocationInput.value.trim();
        const equipment = isMaintenance ? maintenanceEquipmentInput.value.trim() : '';
        const unit = scheduleUnitInput.value.trim();
        const assignee = scheduleAssigneeInput.value.trim();
        const type = scheduleTypeInput.value;
        const status = scheduleStatusInput.value;
        const datesOptional = scheduleAllowsMissingDate(status);
        const storageDate = date || editingScheduleDate || getTodayString();
        const selectedEvidence = isMaintenance ? maintenanceEvidenceInput.files[0] : null;
        if (parseScheduleAssignees(assignee).length > 5) {
            await showCustomAlert('Chỉ được chọn tối đa 5 người thực hiện.');
            return;
        }
        if ((!date && !datesOptional) || (!endDate && !datesOptional) ||
            (isMaintenance && Boolean(date) !== Boolean(endDate)) ||
            (date && !isValidYmd(date)) || (endDate && !isValidYmd(endDate)) ||
            (date && endDate && endDate < date) ||
            (dueDate && !isValidYmd(dueDate)) ||
            (!isMaintenance && ((!time && !datesOptional) ||
                (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)))) ||
            !content || !unit || !assignee ||
            (isMaintenance && !equipment)) {
            await showCustomAlert(isMaintenance
                ? 'Vui lòng nhập nội dung, thiết bị, đơn vị, người phụ trách và khoảng ngày hợp lệ.'
                : 'Vui lòng nhập ngày, giờ hợp lệ, nội dung xử lý, đơn vị và người phụ trách.');
            return;
        }
        if (isMaintenance && (!maintenanceCycleInput.value ||
            (dueDate && date && dueDate < date))) {
            await showCustomAlert('Vui lòng chọn chu kỳ và ngày đến hạn hợp lệ.');
            return;
        }
        const validStatuses = isMaintenance
            ? ['Đã lên lịch', 'Đang bảo trì', 'Hoàn thành', 'Cần chú ý', 'Chờ', 'Đã hủy']
            : ['Chưa bắt đầu', 'Đang thực hiện', 'Chậm tiến độ', 'Đã lên lịch', 'Hoàn thành', 'Chờ', 'Đã hủy'];
        if (type !== activeScheduleType || !validStatuses.includes(status)) {
            await showCustomAlert('Loại lịch không khớp hoặc trạng thái không hợp lệ.');
            return;
        }
        if (selectedEvidence && selectedEvidence.size > 10 * 1024 * 1024) {
            await showCustomAlert('Tệp bằng chứng không được vượt quá 10 MB.');
            return;
        }

        const link = isMaintenance ? maintenanceLinkInput.value.trim() : '';
        if (link) {
            try {
                const parsedLink = new URL(link);
                if (!['http:', 'https:'].includes(parsedLink.protocol)) throw new Error('invalid protocol');
            } catch (error) {
                await showCustomAlert('Vui lòng nhập liên kết bắt đầu bằng http:// hoặc https://.');
                return;
            }
        }

        const [year, month, day] = storageDate.split('-');
        const now = Date.now();
        const isEditing = Boolean(editingScheduleId);
        const schedule = {
            date,
            time,
            type,
            content,
            unit,
            location: isMaintenance ? unit : content,
            assignee,
            status,
            note: isMaintenance ? maintenanceNoteInput.value.trim() : scheduleNoteInput.value.trim(),
            createdAt: editingScheduleCreatedAt || now,
            updatedAt: now
        };
        if (isMaintenance) {
            schedule.startDate = date;
            schedule.endDate = endDate;
            schedule.dueDate = dueDate;
            schedule.maintenanceContent = content;
            schedule.equipment = equipment;
            schedule.cycle = maintenanceCycleInput.value;
            schedule.result = maintenanceResultInput.value.trim();
            schedule.link = link;
            schedule.evidenceUrl = editingScheduleData?.evidenceUrl || '';
            schedule.evidenceName = editingScheduleData?.evidenceName || '';
            schedule.evidencePath = editingScheduleData?.evidencePath || '';
        }

        const scheduleControls = [
            ...Array.from(scheduleForm.elements),
            ...scheduleList.querySelectorAll('button')
        ];
        const previousDisabledStates = scheduleControls.map(control => control.disabled);
        scheduleControls.forEach(control => { control.disabled = true; });
        showLoading();
        try {
            const scheduleId = editingScheduleId || push(scheduleRef(year, month, day)).key;
            if (!scheduleId) throw new Error('Không thể tạo mã lịch.');
            if (selectedEvidence) {
                const evidencePath = `storeMaintenanceEvidence/${getCurrentUserId()}/${scheduleId}/${encodeURIComponent(selectedEvidence.name)}`;
                const uploadedEvidence = await uploadBytes(firebaseStorageRef(storage, evidencePath), selectedEvidence, {
                    contentType: selectedEvidence.type || 'application/octet-stream'
                });
                schedule.evidenceUrl = await getDownloadURL(uploadedEvidence.ref);
                schedule.evidenceName = selectedEvidence.name;
                schedule.evidencePath = evidencePath;
            }
            if (editingScheduleId) {
                const [oldYear, oldMonth, oldDay] = editingScheduleDate.split('-');
                if (editingScheduleDate === storageDate) {
                    await update(scheduleRef(oldYear, oldMonth, oldDay, scheduleId), schedule);
                } else {
                    await update(ref(db), {
                        [`storeMaintenanceSchedules/${getCurrentUserId()}/${oldYear}/${oldMonth}/${oldDay}/${scheduleId}`]: null,
                        [`storeMaintenanceSchedules/${getCurrentUserId()}/${year}/${month}/${day}/${scheduleId}`]: schedule
                    });
                }
            } else {
                await set(scheduleRef(year, month, day, scheduleId), schedule);
            }
            setScheduleFormMode();
            closeMenuDetailModal(scheduleEditorModal, false);
            await loadScheduleList();
            await showCustomAlert(isEditing ? 'Đã cập nhật lịch thành công.' : 'Đã thêm lịch thành công.');
        } catch (e) {
            console.error('Lỗi lưu lịch cửa hàng/bảo trì:', e);
            await showCustomAlert(`Không thể lưu lịch: ${e && e.message ? e.message : String(e)}`);
        } finally {
            scheduleControls.forEach((control, index) => {
                control.disabled = previousDisabledStates[index];
            });
            hideLoading();
        }
    });

    openScheduleFormBtn.onclick = () => {
        setScheduleFormMode();
        openScheduleEditorModal();
    };
    deleteAllSchedulesBtn.onclick = async () => {
        if (!isAdmin()) {
            await showCustomAlert('Bạn không có quyền xóa lịch.');
            return;
        }

        const requestUserId = getCurrentUserId();
        const requestType = activeScheduleType;
        const typeLabel = requestType === 'maintenance' ? 'bảo trì' : 'đi cửa hàng';
        const wasDisabled = deleteAllSchedulesBtn.disabled;
        let listReloaded = false;
        deleteAllSchedulesBtn.disabled = true;
        showLoading();
        try {
            const snapshot = await get(scheduleRef());
            if (!snapshot.exists()) {
                await loadScheduleList();
                listReloaded = true;
                await showCustomAlert(`Không có lịch ${typeLabel} nào để xóa.`);
                return;
            }

            const updates = {};
            let count = 0;
            snapshot.forEach(yearSnapshot => {
                yearSnapshot.forEach(monthSnapshot => {
                    monthSnapshot.forEach(daySnapshot => {
                        daySnapshot.forEach(scheduleSnapshot => {
                            const schedule = scheduleSnapshot.val();
                            if (schedule && typeof schedule === 'object' && schedule.type === requestType) {
                                updates[
                                    `storeMaintenanceSchedules/${requestUserId}/${yearSnapshot.key}/${monthSnapshot.key}/${daySnapshot.key}/${scheduleSnapshot.key}`
                                ] = null;
                                count += 1;
                            }
                        });
                    });
                });
            });

            if (count === 0) {
                await loadScheduleList();
                listReloaded = true;
                await showCustomAlert(`Không có lịch ${typeLabel} nào để xóa.`);
                return;
            }

            if (!await showCustomConfirm(
                `Xác nhận xóa toàn bộ ${count} lịch ${typeLabel}? Thao tác này không thể hoàn tác và không ảnh hưởng đến loại lịch còn lại.`
            )) return;

            if (!isAdmin() || requestUserId !== getCurrentUserId()) {
                await showCustomAlert('Tài khoản đã thay đổi. Vui lòng tải lại danh sách và thử lại.');
                return;
            }

            await update(ref(db), updates);
            if (editingScheduleData?.type === requestType) setScheduleFormMode();
            await loadScheduleList();
            listReloaded = true;
            await showCustomAlert(`Đã xóa toàn bộ ${count} lịch ${typeLabel}.`);
        } catch (error) {
            console.error('Lỗi xóa toàn bộ lịch cửa hàng/bảo trì:', error);
            await showCustomAlert(`Không thể xóa lịch: ${error?.message || String(error)}`);
        } finally {
            hideLoading();
            if (activeScheduleType === requestType && !listReloaded) {
                deleteAllSchedulesBtn.disabled = wasDisabled;
            }
        }
    };
    importScheduleBtn.onclick = () => scheduleImportFile.click();
    exportScheduleBtn.onclick = async () => {
        exportScheduleBtn.disabled = true;
        showLoading();
        try {
            await exportScheduleWorkbook(activeScheduleType);
        } catch (error) {
            console.error('Lỗi xuất lịch ra Excel:', error);
            await showCustomAlert(`Không thể xuất lịch: ${error?.message || String(error)}`);
        } finally {
            exportScheduleBtn.disabled = false;
            hideLoading();
        }
    };
    scheduleImportFile.addEventListener('change', async () => {
        const file = scheduleImportFile.files?.[0];
        if (!file) return;
        importScheduleBtn.disabled = true;
        showLoading();
        try {
            await importScheduleWorkbook(file, activeScheduleType);
        } catch (error) {
            console.error('Lỗi nhập lịch từ Excel:', error);
            await showCustomAlert(`Không thể nhập lịch: ${error?.message || String(error)}`);
        } finally {
            scheduleImportFile.value = '';
            importScheduleBtn.disabled = false;
            hideLoading();
        }
    });
    refreshScheduleBtn.onclick = loadScheduleList;
    cancelScheduleEditBtn.onclick = () => closeMenuDetailModal(scheduleEditorModal);
}

// conflict prevention wrappers
const originalToggleNbDay = toggleNbDay;
toggleNbDay = async function (dateStr) {
    // allow removal regardless
    if (nbDays[dateStr]) {
        return await originalToggleNbDay(dateStr);
    }
    // adding NB, reject if NL exists
    if (isNlDay(dateStr)) {
        await showCustomAlert('❌ Không thể đánh dấu NB trùng với ngày NL');
        return false;
    }
    if (isTlDay(dateStr)) {
        await showCustomAlert('❌ Không thể đánh dấu NB trùng với ngày TL');
        return false;
    }
    if (isTetDay(dateStr)) {
        await showCustomAlert('❌ Không thể đánh dấu NB trùng với ngày Tết');
        return false;
    }
    return await originalToggleNbDay(dateStr);
};

const originalToggleNlDay = toggleNlDay;
toggleNlDay = async function (dateStr) {
    // allow removal regardless
    if (nlDays[dateStr]) {
        return await originalToggleNlDay(dateStr);
    }
    // adding NL, reject if NB exists
    if (isNbDay(dateStr)) {
        await showCustomAlert('❌ Không thể đánh dấu NL trùng với ngày NB');
        return false;
    }
    if (isTlDay(dateStr)) {
        await showCustomAlert('❌ Không thể đánh dấu NL trùng với ngày TL');
        return false;
    }
    if (isTetDay(dateStr)) {
        await showCustomAlert('❌ Không thể đánh dấu NL trùng với ngày Tết');
        return false;
    }
    return await originalToggleNlDay(dateStr);
};

const originalToggleTlDay = toggleTlDay;
toggleTlDay = async function (dateStr) {
    if (tlDays[dateStr]) {
        return await originalToggleTlDay(dateStr);
    }
    if (isNbDay(dateStr)) {
        await showCustomAlert('❌ Không thể đánh dấu TL trùng với ngày NB');
        return false;
    }
    if (isNlDay(dateStr)) {
        await showCustomAlert('❌ Không thể đánh dấu TL trùng với ngày NL');
        return false;
    }
    if (isTetDay(dateStr)) {
        await showCustomAlert('❌ Không thể đánh dấu TL trùng với ngày Tết');
        return false;
    }
    return await originalToggleTlDay(dateStr);
};

// Mở modal lựa chọn ngày NB
if (selectNbDayBtn) {
    selectNbDayBtn.onclick = () => {
        // Reset state
        nbTempSelectedDates = [];
        nbSelectedYear = new Date().getFullYear();
        nbSelectedMonth = null;

        // Reset to month selection view
        monthSelectSection.style.display = 'block';
        calendarSelectSection.style.display = 'none';

        // Populate year dropdown
        populateYearSelect();

        // Populate month list immediately
        populateMonthList();

        // Show modal
        nbSelectModal.style.display = 'flex';
    };
}

// Mở modal lựa chọn ngày NL
if (selectNlDayBtn) {
    selectNlDayBtn.onclick = () => {
        nlTempSelectedDates = [];
        nlSelectedYear = new Date().getFullYear();
        nlSelectedMonth = null;

        nlMonthSelectSection.style.display = 'block';
        nlCalendarSelectSection.style.display = 'none';

        // populate year dropdown for NL
        populateYearSelect();
        populateNlMonthList();

        nlSelectModal.style.display = 'flex';
    };
}

if (selectTlDayBtn) {
    selectTlDayBtn.onclick = () => {
        tlTempSelectedDates = [];
        tlSelectedYear = new Date().getFullYear();
        tlSelectedMonth = null;
        tlMonthSelectSection.style.display = 'block';
        tlCalendarSelectSection.style.display = 'none';
        populateYearSelect();
        populateTlMonthList();
        tlSelectModal.style.display = 'flex';
    };
}

// Đóng modal NB
if (closeNbSelectModal) {
    closeNbSelectModal.onclick = () => nbSelectModal.style.display = 'none';
}
// Đóng modal NL
if (closeNlSelectModal) {
    closeNlSelectModal.onclick = () => nlSelectModal.style.display = 'none';
}
if (closeTlSelectModal) {
    closeTlSelectModal.onclick = () => tlSelectModal.style.display = 'none';
}

// Click ngoài modal để đóng NB/NL
if (nbSelectModal) {
    nbSelectModal.onclick = (e) => {
        if (e.target === nbSelectModal) nbSelectModal.style.display = 'none';
    };
}
if (nlSelectModal) {
    nlSelectModal.onclick = (e) => {
        if (e.target === nlSelectModal) nlSelectModal.style.display = 'none';
    };
}
if (tlSelectModal) {
    tlSelectModal.onclick = (e) => {
        if (e.target === tlSelectModal) tlSelectModal.style.display = 'none';
    };
}

// Khi chọn năm mới NB
if (nbYearSelect) {
    nbYearSelect.onchange = () => {
        nbSelectedYear = parseInt(nbYearSelect.value);
        populateMonthList();
    };
}
// Khi chọn năm mới NL
if (nlYearSelect) {
    nlYearSelect.onchange = () => {
        nlSelectedYear = parseInt(nlYearSelect.value);
        populateNlMonthList();
    };
}
if (tlYearSelect) {
    tlYearSelect.onchange = () => {
        tlSelectedYear = parseInt(tlYearSelect.value);
        populateTlMonthList();
    };
}

// Quay lại từ lịch về chọn tháng NB
if (nbCalendarBack) {
    nbCalendarBack.onclick = () => {
        monthSelectSection.style.display = 'block';
        calendarSelectSection.style.display = 'none';
    };
}
// Quay lại NL
if (nlCalendarBack) {
    nlCalendarBack.onclick = () => {
        nlMonthSelectSection.style.display = 'block';
        nlCalendarSelectSection.style.display = 'none';
    };
}
if (tlCalendarBack) {
    tlCalendarBack.onclick = () => {
        tlMonthSelectSection.style.display = 'block';
        tlCalendarSelectSection.style.display = 'none';
    };
}

// Xác nhận lựa chọn ngày NB
if (nbConfirmButton) {
    nbConfirmButton.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý ngày NB.'); return; }
        if (nbTempSelectedDates.length === 0) {
            await showCustomAlert('Vui lòng chọn ít nhất một ngày!');
            return;
        }

        try {
            const updates = {};
            for (const dateStr of nbTempSelectedDates) {
                if (isNlDay(dateStr)) throw new Error('Ngày ' + dateStr + ' đã là NL');
                const [year, month, day] = dateStr.split('-');
                updates[`nbDays/${getCurrentUserId()}/${year}/${month}/${day}`] = true;
            }
            await update(ref(db), updates);
            for (const dateStr of nbTempSelectedDates) {
                nbDays[dateStr] = true;
            }

            // Thông báo thành công
            await showCustomAlert('✔️ Đã lựa chọn ' + nbTempSelectedDates.length + ' ngày NB thành công!');

            // Đóng modal
            nbSelectModal.style.display = 'none';

            // Tải lại lịch để cập nhật
            if (selectedDate) {
                loadTasks(selectedDate);
            }
            renderCalendar();
        } catch (e) {
            console.error('Lỗi lưu ngày NB:', e);
            await showCustomAlert('❌ Lỗi khi lưu ngày NB: ' + e.message);
        }
    };
}

// Xác nhận lựa chọn ngày NL
if (nlConfirmButton) {
    nlConfirmButton.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý ngày NL.'); return; }
        if (nlTempSelectedDates.length === 0) {
            await showCustomAlert('Vui lòng chọn ít nhất một ngày!');
            return;
        }

        try {
            // kiểm tra xung đột với NB trước khi ghi
            for (const dateStr of nlTempSelectedDates) {
                if (isNbDay(dateStr)) throw new Error('Ngày ' + formatDisplayDate(dateStr) + ' đã được đánh dấu NB');
            }
            const updates = {};
            for (const dateStr of nlTempSelectedDates) {
                const [year, month, day] = dateStr.split('-');
                updates[`nlDays/${getCurrentUserId()}/${year}/${month}/${day}`] = true;
            }
            await update(ref(db), updates);
            for (const dateStr of nlTempSelectedDates) {
                nlDays[dateStr] = true;
            }
            await showCustomAlert('✔️ Đã lựa chọn ' + nlTempSelectedDates.length + ' ngày NL thành công!');
            nlSelectModal.style.display = 'none';
            if (selectedDate) {
                loadTasks(selectedDate);
            }
            renderCalendar();
        } catch (e) {
            console.error('Lỗi lưu ngày NL:', e);
            await showCustomAlert('❌ Lỗi khi lưu ngày NL: ' + e.message);
        }
    };
}

if (tlConfirmButton) {
    tlConfirmButton.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền quản lý ngày TL.'); return; }
        if (tlTempSelectedDates.length === 0) {
            await showCustomAlert('Vui lòng chọn ít nhất một ngày!');
            return;
        }

        try {
            const updates = {};
            for (const dateStr of tlTempSelectedDates) {
                if (isNbDay(dateStr)) throw new Error('Ngày ' + formatDisplayDate(dateStr) + ' đã được đánh dấu NB');
                if (isNlDay(dateStr)) throw new Error('Ngày ' + formatDisplayDate(dateStr) + ' đã được đánh dấu NL');
                const [year, month, day] = dateStr.split('-');
                updates[`tlDays/${getCurrentUserId()}/${year}/${month}/${day}`] = true;
            }
            await update(ref(db), updates);
            tlTempSelectedDates.forEach(dateStr => { tlDays[dateStr] = true; });
            await showCustomAlert('✔️ Đã lựa chọn ' + tlTempSelectedDates.length + ' ngày TL thành công!');
            tlSelectModal.style.display = 'none';
            if (selectedDate) loadTasks(selectedDate);
            renderCalendar();
        } catch (e) {
            console.error('Lỗi lưu ngày TL:', e);
            await showCustomAlert('❌ Lỗi khi lưu ngày TL: ' + e.message);
        }
    };
}

/* Mở modal nhân bản nâng cao */
const duplicateDayBtn = document.getElementById("duplicateDayBtn");
if (duplicateDayBtn) {
    duplicateDayBtn.onclick = async () => {
        if (!isAdmin()) { await showCustomAlert('Bạn không có quyền sử dụng tính năng này'); return; }
        if (!selectedDate) { await showCustomAlert("Vui lòng chọn ngày trước!"); return; }
        advancedDates = [];
        dateList.innerHTML = "";
        multiDatePicker.value = "";
        await loadAdvancedSourceTaskSelection();
        advModal.style.display = "flex";
    };
}

/* Đóng modal */
closeAdvModal.onclick = () => advModal.style.display = "none";
advModal.onclick = e => { if (e.target === advModal) advModal.style.display = "none"; };

/* Thêm ngày vào danh sách */
addDateBtn.onclick = () => {
    const d = multiDatePicker.value;
    if (!d) { showCustomAlert("Vui lòng chọn ngày hợp lệ!"); return; }
    if (advancedDates.includes(d)) return;
    advancedDates.push(d);

    const li = document.createElement("li");
    li.textContent = formatDisplayDate(d) + " ❌";
    li.style.cursor = "pointer";
    li.onclick = () => {
        advancedDates = advancedDates.filter(x => x !== d);
        li.remove();
    };
    dateList.appendChild(li);
    multiDatePicker.value = "";
};

/* Hàm nhân bản */
confirmAdvBtn.onclick = async () => {
    if (!selectedDate) { await showCustomAlert("Vui lòng chọn ngày nguồn!"); return; }
    const [sy, sm] = selectedDate.split("-");
    const sw = getWeekNumber(selectedDate);

    try {
        const isAdvancedTaskSelected = (sourceDate, record, index) =>
            selectedAdvancedTaskKeys.has(getAdvancedTaskKey(sourceDate, record.key, index));

        async function getAllWeekTasks(year, month, weekId) {
            const r = tasksRef(year, month, weekId);
            const snap = await get(r);
            const allTasks = {};
            if (snap.exists()) {
                snap.forEach(dateSnap => {
                    const dateKey = dateSnap.key;
                    allTasks[dateKey] = [];
                    dateSnap.forEach(ch => {
                        allTasks[dateKey].push({ key: ch.key, task: ch.val() });
                    });
                });
            }
            return allTasks;
        }

        let allSourceTasks = {};
        let sourceTaskCount = 0;

        // Lấy công việc từ nguồn (tuần hoặc ngày)
        if (duplicateType.value === "week" || duplicateType.value === "month") {
            // Nhân bản tuần/tháng: lấy toàn bộ công việc của tuần/tháng
            if (duplicateType.value === "week") {
                allSourceTasks = await getAllWeekTasks(sy, sm, sw);
                sourceTaskCount = Object.values(allSourceTasks).reduce((sum, arr) => sum + arr.length, 0);
            } else {
                // Month: lấy tất cả công việc của tháng
                const r = tasksRef(sy, sm);
                const snap = await get(r);
                sourceTaskCount = 0;
                if (snap.exists()) {
                    snap.forEach(weekSnap => {
                        weekSnap.forEach(dateSnap => {
                            const dateKey = dateSnap.key;
                            allSourceTasks[dateKey] = [];
                            dateSnap.forEach(ch => {
                                allSourceTasks[dateKey].push({ key: ch.key, task: ch.val() });
                                sourceTaskCount++;
                            });
                        });
                    });
                }
            }
        } else {
            // Nhân bản ngày hoặc nhiều ngày: lấy công việc của ngày được chọn
            const snap = await get(tasksRef(sy, sm, sw, selectedDate));
            if (snap.exists()) {
                allSourceTasks[selectedDate] = [];
                snap.forEach(ch => {
                    allSourceTasks[selectedDate].push({ key: ch.key, task: ch.val() });
                });
                sourceTaskCount = allSourceTasks[selectedDate].length;
            }
        }

        if (sourceTaskCount === 0) { await showCustomAlert("Không có công việc để nhân bản!"); return; }

        function getSelectedSourceTaskCount() {
            let count = 0;
            for (const [sourceDate, records] of Object.entries(allSourceTasks)) {
                records.forEach((record, index) => {
                    if (isAdvancedTaskSelected(sourceDate, record, index)) count++;
                });
            }
            return count;
        }

        const selectedSourceTaskCount = getSelectedSourceTaskCount();
        if (selectedSourceTaskCount === 0) {
            await showCustomAlert("Vui lòng chọn ít nhất một công việc để nhân bản!");
            return;
        }
        if (duplicateType.value === "week") {
            await showCustomAlert(`🔎 Tìm thấy ${selectedSourceTaskCount} công việc đã chọn ở tuần ${sw}`);
        } else if (duplicateType.value === "month") {
            await showCustomAlert(`🔎 Tìm thấy ${selectedSourceTaskCount} công việc đã chọn ở tháng ${sm}/${sy}`);
        } else {
            await showCustomAlert(`🔎 Tìm thấy ${selectedSourceTaskCount} công việc đã chọn ở ${formatDisplayDate(selectedDate)}`);
        }

        const duplicateTo = async (targetDate, sourceStartDate) => {
            const [ty, tm] = targetDate.split("-");
            const tw = getWeekNumber(targetDate);

            // Nếu đang nhân bản tuần/tháng, lấy công việc tương ứng ngày nguồn và nhân bản sang ngày đích
            if (duplicateType.value === "week" || duplicateType.value === "month") {
                // Tìm ngày tương ứng trong allSourceTasks
                // sourceStartDate là ngày bắt đầu của tuần/tháng nguồn
                const sourceStart = parseYMD(sourceStartDate);
                const targetStart = parseYMD(targetDate);

                for (const [sourceDateKey, tasksArr] of Object.entries(allSourceTasks)) {
                    // Tính offset ngày từ ngày bắt đầu tuần/tháng (use local dates)
                    const sourceDate = parseYMD(sourceDateKey);
                    const dayOffset = Math.round((sourceDate - sourceStart) / (1000 * 60 * 60 * 24));
                    const newTargetDate = new Date(targetStart);
                    newTargetDate.setDate(targetStart.getDate() + dayOffset);
                    const newTargetDateStr = toYMDLocal(newTargetDate);
                    const [nty, ntm] = newTargetDateStr.split("-");
                    const ntw = getWeekNumber(newTargetDateStr);

                    for (let taskIndex = 0; taskIndex < tasksArr.length; taskIndex++) {
                        const record = tasksArr[taskIndex];
                        if (!isAdvancedTaskSelected(sourceDateKey, record, taskIndex)) continue;
                        const task = record.task;
                        const sourceTaskStart = task.startDate || sourceDateKey;
                        const sourceStartDate = parseYMD(sourceTaskStart);
                        const targetStartDate = parseYMD(newTargetDateStr);

                        let newEndDate = newTargetDateStr;
                        if (task.endDate) {
                            const originalEndDate = parseYMD(task.endDate);
                            const durationDays = Math.round((originalEndDate - sourceStartDate) / (1000 * 60 * 60 * 24));
                            if (durationDays > 0) {
                                const shiftedEnd = new Date(targetStartDate);
                                shiftedEnd.setDate(shiftedEnd.getDate() + durationDays);
                                newEndDate = toYMDLocal(shiftedEnd);
                            }
                        }

                        const duplicatedTask = {
                            ...task,
                            startDate: newTargetDateStr,
                            endDate: newEndDate
                        };
                        const duplicatedTaskRef = await push(tasksRef(nty, ntm, ntw, newTargetDateStr), duplicatedTask);
                        await recordTaskEdit('duplicated', duplicatedTask, newTargetDateStr, duplicatedTaskRef.key, buildTaskSummaryDetails(duplicatedTask, 'Nhân bản theo khoảng ngày'));
                    }
                }
            } else {
                // Nhân bản ngày: dùng công việc từ selectedDate
                const tasksArr = allSourceTasks[selectedDate] || [];
                for (let taskIndex = 0; taskIndex < tasksArr.length; taskIndex++) {
                    const record = tasksArr[taskIndex];
                    if (!isAdvancedTaskSelected(selectedDate, record, taskIndex)) continue;
                    const task = record.task;
                    const sourceTaskStart = task.startDate || selectedDate;
                    const sourceStartDate = parseYMD(sourceTaskStart);
                    const targetStartDate = parseYMD(targetDate);

                    let newEndDate = targetDate;
                    if (task.endDate) {
                        const originalEndDate = parseYMD(task.endDate);
                        const durationDays = Math.round((originalEndDate - sourceStartDate) / (1000 * 60 * 60 * 24));
                        if (durationDays > 0) {
                            const shiftedEnd = new Date(targetStartDate);
                            shiftedEnd.setDate(shiftedEnd.getDate() + durationDays);
                            newEndDate = toYMDLocal(shiftedEnd);
                        }
                    }

                    const duplicatedTask = {
                        ...task,
                        startDate: targetDate,
                        endDate: newEndDate
                    };
                    const duplicatedTaskRef = await push(tasksRef(ty, tm, tw, targetDate), duplicatedTask);
                    await recordTaskEdit('duplicated', duplicatedTask, targetDate, duplicatedTaskRef.key, buildTaskSummaryDetails(duplicatedTask, 'Nhân bản sang ngày khác'));
                }
            }
        };

        if (duplicateType.value === "multi") {
            showLoading();
            try {
                if (advancedDates.length === 0) {
                    const targetDate = prompt("Nhập ngày muốn nhân bản tới (YYYY-MM-DD):");
                    if (!targetDate || targetDate === selectedDate) { await showCustomAlert("Ngày đích không hợp lệ hoặc trùng ngày nguồn!"); return; }
                    await duplicateTo(targetDate);
                    hideLoading();
                    await showCustomAlert(`✅ Đã nhân bản ${selectedSourceTaskCount} công việc sang ${formatDisplayDate(targetDate)}`);
                } else {
                    for (const d of advancedDates) await duplicateTo(d);
                    hideLoading();
                    await showCustomAlert(`✅ Đã nhân bản ${selectedSourceTaskCount * advancedDates.length} công việc`);
                }
            } catch (error) {
                hideLoading();
                throw error;
            }
        }

        if (duplicateType.value === "week") {
            // Nhân bản tuần: người dùng chọn tuần đích để nhân bản vào - cần loading
            showLoading();
            try {
                if (!targetWeekSelect.value) { await showCustomAlert("Vui lòng chọn tuần đích!"); return; }
                const [ty, tm, tw] = targetWeekSelect.value.split("|");
                const weekNum = parseInt(tw.replace("week", ""));

                // Lấy ngày đầu tuần nguồn
                const sourceWeekNum = parseInt(getWeekNumber(selectedDate).replace("week", ""));
                const [sy, sm] = selectedDate.split("-");
                const sourceRange = getWeekStartEnd(parseInt(sy), parseInt(sm), sourceWeekNum);

                // Lấy ngày đầu tuần đích
                const targetRange = getWeekStartEnd(parseInt(ty), parseInt(tm), weekNum);

                await duplicateTo(targetRange.startDate, sourceRange.startDate);

                // Hiển thị chi tiết số công việc của mỗi ngày trong tuần
                let detailMsg = `✅ Nhân bản tuần ${weekNum} - ${pad(tm)}/${ty}<br>`;
                detailMsg += `   (${targetRange.startStr} - ${targetRange.endStr})<br>`;
                detailMsg += `   Tổng: ${selectedSourceTaskCount} công việc trên ${Object.keys(allSourceTasks).length} ngày`;
                hideLoading();
                await showCustomAlert(detailMsg);
            } catch (error) {
                hideLoading();
                throw error;
            }
        }

        if (duplicateType.value === "month") {
            // Nhân bản tháng: người dùng chọn tháng đích để nhân bản vào - cần loading
            showLoading();
            try {
                if (!targetMonthPicker.value) { await showCustomAlert("Vui lòng chọn tháng đích!"); return; }
                const [ty, tm] = targetMonthPicker.value.split("-");
                const [sy, sm] = selectedDate.split("-");
                const sourceFirstDate = `${sy}-${sm}-01`;
                const targetFirstDate = `${ty}-${tm}-01`;
                await duplicateTo(targetFirstDate, sourceFirstDate);
                hideLoading();
                await showCustomAlert(`✅ Đã nhân bản ${selectedSourceTaskCount} công việc sang tháng ${tm}/${ty}`);
            } catch (error) {
                hideLoading();
                throw error;
            }
        }
    } catch (error) {
        console.error(error);
        await showCustomAlert("❌ Có lỗi khi nhân bản!");
    }
};

/* ========== TẢI CÔNG VIỆC CỦA TUẦN ========== */
/**
 * Tải và hiển thị tất cả công việc của một tuần cụ thể
 * Công việc được sắp xếp theo ngày tăng dần, mỗi ngày hiển thị các công việc của nó
 * @param {string} y - Năm (YYYY)
 * @param {string} m - Tháng (MM, 01-12)
 * @param {string} weekId - ID của tuần (week1, week2, ...)
 */
function loadTasksForWeek(y, m, weekId) {
    if (searchFilterSection) {
        searchFilterSection.style.display = '';
        searchFilterSection.classList.remove('task-toolbar-empty-day');
        searchFilterSection.parentElement.classList.remove('task-day-header-empty');
    }
    const r = tasksRef(y, m, weekId);
    // Lắng nghe thay đổi dữ liệu từ Firebase Realtime Database
    onValue(r, snap => {
        taskTable.innerHTML = ""; // Xóa bảng công việc cũ
        let i = 1; // Số thứ tự công việc
        if (snap.exists()) {
            // Lấy danh sách các ngày và sắp xếp theo thứ tự tăng dần
            const dates = [];
            snap.forEach(dateSnap => dates.push(dateSnap.key));
            dates.sort();

            // Lặp qua từng ngày trong tuần
            for (const dateKey of dates) {
                const dateSnap = snap.child(dateKey);
                let dateTaskCount = 0;
                // Lặp qua từng công việc trong ngày
                dateSnap.forEach(ch => {
                    dateTaskCount++;
                    const t = ch.val(); // Dữ liệu công việc
                    const k = ch.key; // ID công việc
                    const row = document.createElement("tr");
                    // Tạo hàng bảng với thông tin công việc (thêm cột ngày)
                    row.innerHTML = `
                        <td><input type="checkbox" class="task-checkbox" data-key="${k}" data-year="${y}" data-month="${m}" data-week="${weekId}" data-date="${dateKey}"></td>
                        <td>${i++}</td>
                        <td><span class="task-name">${t.content}</span>${getTaskCategoryPriorityMarkup(t)}${getTaskReminderMarkup(t)}</td>
                        <td>${t.description || ''}</td>
                        <td>${t.requester || ''}</td>
                        <td>${t.unit || ''}</td>
                        <td>${t.assignee || ''}</td>
                        <td>${t.startDate ? formatDisplayDate(t.startDate) : ''}</td>
                        <td>${t.endDate ? formatDisplayDate(t.endDate) : ''}</td>
                        <td>${t.result || ''}</td>
                        <td>${t.direction || ''}</td>
                        <td><span class="${statusClass(t.status || 'Chưa bắt đầu')}">${t.status || 'Chưa bắt đầu'}</span></td>
                        <td>${t.completion || ''}</td>
                        <td>${t.note || ''}</td>
                        <td>
                            <div class="task-actions">
                                <button class="btn-duplicate icon-action" aria-label="Nhân bản"></button>
                                <button class="btn-edit icon-action" aria-label="Sửa"></button>
                                <button class="btn-delete icon-action" aria-label="Xóa"></button>
                            </div>
                        </td>
                    `;
                    appendTaskMobileCard(row);
                    taskTable.appendChild(row);
                });
            }
            // Hoàn tất việc render bảng công việc của tuần
        } else {
            console.log('loadTasksForWeek: Không có dữ liệu cho tuần này');
        }
    });
}
/* ========== ĐẾM CÔNG VIỆC - XÓA NGÀY/TUẦN/THÁNG ========== */
/**
 * Đếm số lượng công việc của một ngày cụ thể
 * @param {string} date - Ngày dưới dạng string (YYYY-MM-DD)
 * @returns {number} Số lượng công việc của ngày đó
 */
async function countTasksForDay(date) {
    const [y, m] = date.split("-");
    const w = getWeekNumber(date);
    const r = tasksRef(y, m, w, date);
    const snap = await get(r);
    let c = 0;
    if (snap.exists()) {
        // Lặp qua từng công việc để đếm
        snap.forEach(ch => {
            c++;
        });
    }
    return c;
}

/**
 * Đếm số lượng công việc của một tuần (từ ngày bất kỳ trong tuần)
 * @param {string} date - Một ngày bất kỳ trong tuần dưới dạng string (YYYY-MM-DD)
 * @returns {number} Số lượng công việc của tuần đó
 */
async function countTasksForWeek(date) {
    const [y, m] = date.split("-");
    const w = getWeekNumber(date);
    const r = tasksRef(y, m, w);
    const snap = await get(r);
    let c = 0;
    if (snap.exists()) {
        // Lặp qua từng ngày trong tuần, rồi lặp qua từng công việc
        snap.forEach(dateSnap => {
            dateSnap.forEach(() => c++);
        });
    }
    return c;
}

/**
 * Đếm số lượng công việc của một tuần cụ thể (được xác định bởi year, month, weekId)
 * @param {string} y - Năm (YYYY)
 * @param {string} m - Tháng (MM, 01-12)
 * @param {string} weekId - ID của tuần (week1, week2, ...)
 * @returns {number} Số lượng công việc của tuần đó
 */
async function countTasksForWeekById(y, m, weekId) {
    const r = tasksRef(y, m, weekId);
    const snap = await get(r);
    let c = 0;
    if (snap.exists()) {
        // Lặp qua từng ngày trong tuần, rồi lặp qua từng công việc
        snap.forEach(dateSnap => dateSnap.forEach(() => c++));
    }
    return c;
}

/**
 * Đếm số lượng công việc của toàn bộ một tháng
 * @param {string} date - Một ngày bất kỳ trong tháng dưới dạng string (YYYY-MM-DD)
 * @returns {number} Số lượng công việc của tháng đó
 */
async function countTasksForMonth(date) {
    const [y, m] = date.split("-");
    const r = tasksRef(y, m);
    const snap = await get(r);
    let c = 0;
    if (snap.exists()) {
        // Lặp qua từng tuần, rồi lặp qua từng ngày, rồi lặp qua từng công việc
        snap.forEach(weekSnap => {
            weekSnap.forEach(dateSnap => {
                dateSnap.forEach(() => c++);
            });
        });
    }
    return c;
}

/**
 * Đếm số ngày có công việc và số lượng công việc của một tháng (kèm chi tiết từng ngày)
 * @param {string} date - Một ngày bất kỳ trong tháng dưới dạng string (YYYY-MM-DD)
 * @returns {object} Đối tượng chứa {daysCount, tasksCount, details} 
 *          - daysCount: số ngày có công việc
 *          - tasksCount: tổng số công việc
 *          - details: object chứa số công việc từng ngày {YYYY-MM-DD: count, ...}
 */
async function countDaysAndTasksForMonth(date) {
    const [y, m] = date.split("-");
    const r = tasksRef(y, m);
    const snap = await get(r);
    let tasksCount = 0;
    const details = {}; // Lưu chi tiết công việc từng ngày {ngày: số công việc}

    if (snap.exists()) {
        const monthData = snap.val();

        // Lặp qua từng tuần trong tháng
        for (const weekKey in monthData) {
            if (monthData.hasOwnProperty(weekKey)) {
                const weekData = monthData[weekKey];
                if (weekData && typeof weekData === 'object') {
                    // Lặp qua từng ngày trong tuần
                    for (const dateKey in weekData) {
                        if (weekData.hasOwnProperty(dateKey)) {
                            const dayTasks = weekData[dateKey];
                            if (dayTasks && typeof dayTasks === 'object') {
                                let taskCount = 0;
                                // Đếm công việc của ngày này
                                for (const taskKey in dayTasks) {
                                    if (dayTasks.hasOwnProperty(taskKey)) {
                                        taskCount++;
                                    }
                                }
                                if (taskCount > 0) {
                                    // Tích lũy count nếu cùng một ngày xuất hiện trong nhiều tuần
                                    details[dateKey] = (details[dateKey] || 0) + taskCount;
                                    tasksCount += taskCount;
                                }
                            }
                        }
                    }
                }
            }
        }
    } else {
        console.log('countDaysAndTasksForMonth: Không có dữ liệu cho tháng này');
    }

    const daysCount = Object.keys(details).length;
    return { daysCount, tasksCount, details };
}

/**
 * Đếm số ngày có công việc và số lượng công việc của một tuần cụ thể (kèm chi tiết từng ngày)
 * @param {string} y - Năm (YYYY)
 * @param {string} m - Tháng (MM, 01-12)
 * @param {string} weekId - ID của tuần (week1, week2, ...)
 * @returns {object} Đối tượng chứa {daysCount, tasksCount, details}
 *          - daysCount: số ngày có công việc
 *          - tasksCount: tổng số công việc
 *          - details: object chứa số công việc từng ngày {YYYY-MM-DD: count, ...}
 */
async function countDaysAndTasksForWeekById(y, m, weekId) {
    const r = tasksRef(y, m, weekId);
    const snap = await get(r);
    let tasksCount = 0;
    const details = {}; // Lưu chi tiết công việc từng ngày {ngày: số công việc}

    if (snap.exists()) {
        const weekData = snap.val();

        // Lặp qua từng ngày trong tuần
        for (const dateKey in weekData) {
            if (weekData.hasOwnProperty(dateKey)) {
                const dayTasks = weekData[dateKey];
                if (dayTasks && typeof dayTasks === 'object') {
                    let taskCount = 0;
                    // Đếm công việc của ngày này
                    for (const taskKey in dayTasks) {
                        if (dayTasks.hasOwnProperty(taskKey)) {
                            taskCount++;
                        }
                    }
                    if (taskCount > 0) {
                        details[dateKey] = taskCount;
                        tasksCount += taskCount;
                    }
                }
            }
        }
    } else {
        console.log('countDaysAndTasksForWeekById: Không có dữ liệu cho tuần này');
    }

    const daysCount = Object.keys(details).length;
    return { daysCount, tasksCount, details };
}

/* ========== XÓA NGÀY / TUẦN / THÁNG ========== */
/**
 * Xử lý sự kiện thay đổi dropdown xóa chính - hiển thị/ẩn các section tương ứng
 */
deleteSelectMain.onchange = () => {
    const type = deleteSelectMain.value;

    // Ẩn tất cả các section xóa
    document.getElementById('deleteDay').style.display = 'none';
    document.getElementById('deleteWeek').style.display = 'none';
    document.getElementById('deleteMonth').style.display = 'none';

    // Hiển thị section tương ứng với loại xóa được chọn
    if (type === 'day') {
        document.getElementById('deleteDay').style.display = 'block';
    } else if (type === 'week') {
        document.getElementById('deleteWeek').style.display = 'block';
    } else if (type === 'month') {
        document.getElementById('deleteMonth').style.display = 'block';
    }
};

/**
 * Xóa tất cả công việc của một ngày cụ thể
 */
if (document.getElementById('deleteDayBtn')) {
    document.getElementById('deleteDayBtn').onclick = async () => {
        // Kiểm tra quyền: Chỉ admin mới có quyền xóa
        if (!isAdmin()) {
            await showCustomAlert('Bạn không có quyền xóa công việc');
            return;
        }

        if (!selectedDate) { await showCustomAlert("Vui lòng chọn ngày trước!"); return; }
        const [y, m] = selectedDate.split("-");
        const w = getWeekNumber(selectedDate);

        // Đếm số công việc cần xóa
        const cnt = await countTasksForDay(selectedDate);
        if (cnt === 0) { await showCustomAlert("Không có công việc để xóa ở ngày này!"); return; }

        // Xác nhận trước khi xóa
        const ok = await showCustomConfirm(`Xác nhận xóa ${cnt} công việc của ngày ${formatDisplayDate(selectedDate)}?`);
        if (!ok) return;

        showLoading();
        try {
            await remove(tasksRef(y, m, w, selectedDate));
            await recordTaskEdit('bulk_deleted', { content: `${cnt} công việc` }, selectedDate, '', `Đã xóa ${cnt} công việc trong ngày`);
            hideLoading();
            await showCustomAlert(`✅ Đã xóa ${cnt} công việc`);
            taskTable.innerHTML = ""; // Xóa bảng hiển thị
        } catch (error) {
            hideLoading();
            console.error(error);
            await showCustomAlert(`❌ Có lỗi khi xóa ngày: ${error && error.message ? error.message : String(error)}`);
        }
    };
}

/**
 * Xóa tất cả công việc của một tuần cụ thể
 */
if (document.getElementById('deleteWeekBtn')) {
    document.getElementById('deleteWeekBtn').onclick = async () => {
        // Kiểm tra quyền: Chỉ admin mới có quyền xóa
        if (!isAdmin()) {
            await showCustomAlert('Bạn không có quyền xóa công việc');
            return;
        }

        try {
            // Xác định tuần: ưu tiên weekSelect, fallback selectedDate
            let y, m, w;
            if (weekSelect && weekSelect.value) {
                [y, m, w] = weekSelect.value.split("|");
            } else if (selectedDate) {
                [y, m] = selectedDate.split("-");
                w = getWeekNumber(selectedDate);
            } else {
                await showCustomAlert("Vui lòng chọn ngày hoặc tuần trước!");
                return;
            }

            // Luôn đọc từ database để đảm bảo đếm đúng tất cả 7 ngày
            const stats = await countDaysAndTasksForWeekById(y, m, w);

            if (!stats || stats.tasksCount === 0) {
                await showCustomAlert("Không có công việc để xóa ở tuần này!");
                return;
            }

            // Xây dựng tin nhắn xác nhận với chi tiết từng ngày
            let msg = `Xác nhận xóa ${stats.daysCount} ngày (${stats.tasksCount} công việc)?<br><br>Chi tiết:`;
            const keys = Object.keys(stats.details).sort();
            for (const k of keys) msg += `<br>- ${formatDisplayDate(k)}: ${stats.details[k]} công việc`;

            // Xác nhận trước khi xóa
            const ok = await showCustomConfirm(msg);
            if (!ok) return;

            // Thực hiện xóa
            showLoading();
            try {
                await remove(tasksRef(y, m, w));
                await recordTaskEdit('bulk_deleted', { content: `${stats.tasksCount} công việc` }, `${y}-${m}`, '', `Đã xóa ${stats.tasksCount} công việc trong tuần`);
                hideLoading();
                await new Promise(r => requestAnimationFrame(r));
                await showCustomAlert(`✅ Đã xóa ${stats.daysCount} ngày (${stats.tasksCount} công việc)`);
                loadTasksForWeek(y, m, w);
            } catch (error) {
                hideLoading();
                throw error;
            }
        } catch (error) {
            console.error(error);
            await showCustomAlert(`❌ Có lỗi khi xóa tuần: ${error && error.message ? error.message : String(error)}`);
        }
    };
}

/**
 * Xóa tất cả công việc của một tháng cụ thể
 */
if (document.getElementById('deleteMonthBtn')) {
    document.getElementById('deleteMonthBtn').onclick = async () => {
        // Kiểm tra quyền: Chỉ admin mới có quyền xóa
        if (!isAdmin()) {
            await showCustomAlert('Bạn không có quyền xóa công việc');
            return;
        }

        try {
            // Xác định tháng: ưu tiên monthPicker, fallback selectedDate
            let y, m;
            if (monthPicker && monthPicker.value) {
                [y, m] = monthPicker.value.split("-");
            } else {
                if (!selectedDate) { await showCustomAlert("Vui lòng chọn ngày hoặc chọn tháng trước!"); return; }
                [y, m] = selectedDate.split("-");
            }

            const sampleDate = `${y}-${pad(m)}-01`;
            const stats = await countDaysAndTasksForMonth(sampleDate);
            if (stats.tasksCount === 0) return showCustomAlert("Không có công việc để xóa ở tháng này!");

            // Xây dựng tin nhắn xác nhận: số ngày + số công việc + chi tiết per-date
            let msg = `Xác nhận xóa ${stats.daysCount} ngày (${stats.tasksCount} công việc) của tháng ${m}/${y}?<br><br>Chi tiết:`;
            const keys = Object.keys(stats.details).sort();
            for (const k of keys) {
                msg += `<br>- ${formatDisplayDate(k)}: ${stats.details[k]} công việc`;
            }

            // Xác nhận trước khi xóa
            const ok = await showCustomConfirm(msg);
            if (!ok) return;

            showLoading();
            try {
                await remove(tasksRef(y, m));
                await recordTaskEdit('bulk_deleted', { content: `${stats.tasksCount} công việc` }, `${y}-${m}`, '', `Đã xóa ${stats.tasksCount} công việc trong tháng`);
                hideLoading();
                await new Promise(r => requestAnimationFrame(r));
                await showCustomAlert(`✅ Đã xóa ${stats.daysCount} ngày (${stats.tasksCount} công việc) của tháng ${m}/${y}`);
                taskTable.innerHTML = ""; // Xóa bảng hiển thị
            } catch (error) {
                hideLoading();
                throw error;
            }
        } catch (error) {
            console.error(error);
            await showCustomAlert("❌ Có lỗi khi xóa tháng!");
        }
    };
}

/* ========== XÓA CÔNG VIỆC ĐÃ CHỌN ========== */
/**
 * Xử lý checkbox "chọn tất cả" - chọn/bỏ chọn toàn bộ công việc trong bảng
 */
selectAllCheckbox.onchange = () => {
    // Lặp qua tất cả checkbox trong bảng công việc
    document.querySelectorAll(".task-checkbox").forEach(cb => {
        cb.checked = selectAllCheckbox.checked;
    });
    document.querySelectorAll(".task-card-checkbox").forEach(cb => {
        cb.checked = selectAllCheckbox.checked;
    });
};

/**
 * Xử lý dropdown xóa công việc đã chọn
 * Cho phép người dùng xóa nhiều công việc cùng lúc
 */
if (deleteSelect) {
    deleteSelect.onchange = async () => {
        const type = deleteSelect.value;
        deleteSelect.value = ""; // Reset dropdown

        if (!type) return;

        if (type === "selected") {
            // ========== XÓA CÔNG VIỆC ĐÃ CHỌN ==========
            // Kiểm tra quyền: Chỉ admin mới có quyền xóa
            if (!isAdmin()) {
                await showCustomAlert('Bạn không có quyền xóa công việc');
                return;
            }

            // Lấy tất cả checkbox đã được chọn
            const selected = document.querySelectorAll(".task-checkbox:checked");
            if (selected.length === 0) { await showCustomAlert("Vui lòng chọn ít nhất 1 công việc!"); return; }

            // Xác nhận trước khi xóa
            if (!await showCustomConfirm(`Xác nhận xóa ${selected.length} công việc?`)) return;

            showLoading();
            try {
                // Lặp qua từng công việc được chọn và xóa
                for (const cb of selected) {
                    const y = cb.dataset.year;
                    const m = cb.dataset.month;
                    const w = cb.dataset.week;
                    const d = cb.dataset.date;
                    const k = cb.dataset.key;
                    await remove(tasksRef(y, m, w, d, k));
                }
                await recordTaskEdit('bulk_deleted', { content: `${selected.length} công việc` }, selected[0]?.dataset.date || '', '', `Đã xóa ${selected.length} công việc đã chọn`);
                hideLoading();
                await new Promise(r => requestAnimationFrame(r));
                await showCustomAlert(`✅ Đã xóa ${selected.length} công việc`);
            } catch (error) {
                hideLoading();
                await new Promise(r => requestAnimationFrame(r));
                await showCustomAlert(`❌ Có lỗi khi xóa: ${error && error.message ? error.message : String(error)}`);
            }
            selectAllCheckbox.checked = false; // Bỏ chọn checkbox "chọn tất cả"
        }
    };
}

if (deleteSelectedMobileBtn && deleteSelect) {
    deleteSelectedMobileBtn.addEventListener('click', () => {
        deleteSelect.value = 'selected';
        deleteSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
}

/* ========== LOGIN / PIN (4 chữ số) ========== */
const loginOverlay = document.getElementById('loginOverlay');
const pinDotsEl = document.getElementById('pinDots');
const loginEmailInput = document.getElementById('loginEmail');
const adminPasswordInput = document.getElementById('adminPassword');
const completeEmailLinkBtn = document.getElementById('completeEmailLinkBtn');
const superAdminLoginBtn = document.getElementById('superAdminLoginBtn');
const loginAuthFields = document.getElementById('loginAuthFields');
const loginAuthToggle = document.getElementById('loginAuthToggle');
const loginMessageEl = document.getElementById('loginMessage');
const loginMessageTextEl = document.getElementById('loginMessageText');
const loginToastCloseBtn = document.getElementById('loginToastClose');
const kpButtons = document.querySelectorAll('.kp');
const kpClear = document.getElementById('kp-clear');
const kpBack = document.getElementById('kp-back');

let enteredPin = '';
let loginInProgress = false;
let accessApprovalUnsubscribe = null;
let approvalRedirectInProgress = false;
let loginToastTimeout = null;
let verifiedAdminUid = null;

function setLoginAuthFieldsVisible(visible, focusEmail = false) {
    loginAuthFields.hidden = !visible;
    loginAuthToggle.setAttribute('aria-expanded', String(visible));
    loginAuthToggle.textContent = visible
        ? 'Ẩn đăng nhập Email'
        : 'Đăng nhập Quản trị viên cấp cao';
    if (visible && focusEmail) loginEmailInput.focus();
}

function updatePinDots() {
    const dots = pinDotsEl.querySelectorAll('.dot');
    dots.forEach((d, i) => d.classList.toggle('filled', i < enteredPin.length));
}

function showLoginMessage(message) {
    if (!loginMessageEl || !loginMessageTextEl) return;
    clearTimeout(loginToastTimeout);
    loginMessageTextEl.textContent = message;
    loginMessageEl.hidden = !message;
    if (message) {
        loginToastTimeout = setTimeout(() => {
            loginMessageEl.hidden = true;
        }, 8000);
    }
}

function dismissLoginToast() {
    clearTimeout(loginToastTimeout);
    loginMessageEl.hidden = true;
}

function describeLoginError(error) {
    const code = String(error?.code || '');
    const detail = String(error?.message || '');
    if (code === 'INVALID_PIN') {
        return detail || 'PIN không đúng.';
    }
    if (code === 'USER_NOT_FOUND') {
        return detail || 'Không tìm thấy tài khoản. Vui lòng kiểm tra PIN.';
    }
    if (code === 'TOO_MANY_ATTEMPTS') {
        return detail || 'Thử đăng nhập sai quá nhiều lần. Vui lòng đợi vài phút rồi thử lại.';
    }
    if (code === 'SUPERADMIN_REQUIRES_PASSWORD') {
        return detail || 'Quản trị viên cấp cao đăng nhập bằng Email/Password ở mục bên dưới.';
    }
    if (code === 'ACCESS_BLOCKED') {
        return 'Tài khoản này đang bị Admin chặn truy cập. Vui lòng liên hệ Quản trị viên.';
    }
    if (code === 'ADMIN_AUTH_REQUIRED') {
        return 'Quản trị viên cấp cao cần đăng nhập bằng Email/Password Firebase.';
    }
    if (code === 'ADMIN_ACCESS_DENIED') {
        return 'Tài khoản Firebase này chưa được cấp quyền Quản trị viên cấp cao.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        return 'Email hoặc mật khẩu Firebase không đúng.';
    }
    if (code === 'PERMISSION_DENIED' || /permission_denied/i.test(detail)) {
        return 'Firebase Realtime Database từ chối quyền truy cập. Kiểm tra Rules của users và accessRequests.';
    }
    if (code === 'auth/operation-not-allowed') {
        return 'Firebase chưa bật Email/Password trong Authentication > Sign-in method.';
    }
    if (code === 'auth/unauthorized-continue-uri' || code === 'auth/invalid-continue-uri' ||
        code === 'auth/unauthorized-domain') {
        return 'Tên miền ứng dụng chưa được phép trong Firebase Authentication.';
    }
    if (code === 'auth/invalid-email') return 'Email không hợp lệ.';
    if (code === 'auth/too-many-requests') return 'Đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.';
    if (code === 'auth/network-request-failed' || code === 'NETWORK_ERROR' ||
        /network request failed/i.test(detail)) {
        return 'Không kết nối được Firebase. Kiểm tra mạng rồi thử lại.';
    }
    if (code || detail) {
        return `Firebase trả lỗi${code ? ` (${code})` : ''}${detail ? `: ${detail}` : '.'}`;
    }
    return 'Không thể xác minh đăng nhập với máy chủ. Vui lòng thử lại.';
}

function normalizeLoginUsers(usersObj) {
    if (usersObj && typeof usersObj === 'object') {
        const keys = Object.keys(usersObj);
        if (keys.length === 1) {
            const inner = usersObj[keys[0]];
            if (inner && typeof inner === 'object' &&
                Object.values(inner).every(user => user && user.pin !== undefined)) {
                return inner;
            }
        }
    }
    return usersObj;
}

async function findAuthorizedSuperAdmin(firebaseUser) {
    const accessSnap = await get(ref(db, `adminAccess/${firebaseUser.uid}`));
    const access = accessSnap.exists() ? accessSnap.val() : null;
    if (access?.enabled !== true || access.role !== 'superadmin' || !access.userId) return null;

    const usersSnap = await get(ref(db, 'users'));
    const users = (usersSnap.exists() ? normalizeLoginUsers(usersSnap.val()) : {}) || {};
    const profile = users[access.userId];
    if (!profile || profile.role !== 'superadmin') return null;
    return { key: access.userId, ...profile };
}

async function loginSuperAdmin() {
    if (loginInProgress) return;
    loginInProgress = true;
    showLoginMessage('');
    let loginMessage = '';
    try {
        showLoading();
        const email = String(loginEmailInput.value || '').trim();
        const password = String(adminPasswordInput.value || '');
        if (!email || !password) {
            const error = new Error('Nhập email và mật khẩu Firebase của Quản trị viên cấp cao.');
            error.code = 'ADMIN_AUTH_REQUIRED';
            throw error;
        }

        const profile = await apiSuperAdminLogin(email, password, 'Ứng dụng');
        verifiedAdminUid = profile.uid || null;
        enterApplication(profile);
    } catch (error) {
        verifiedAdminUid = null;
        console.error('Không thể đăng nhập Super Admin:', error);
        loginMessage = describeLoginError(error);
    } finally {
        hideLoading();
        loginInProgress = false;
        adminPasswordInput.value = '';
        if (loginMessage) showLoginMessage(loginMessage);
    }
}

function enterApplication(user) {
    sessionStorage.setItem('user', JSON.stringify(user));
    updateUserDisplay();
    document.getElementById('mainContent').style.display = 'block';
    loginOverlay.classList.add('hidden');
    startApp();
}

function hasVerifiedEmailSession(email) {
    try {
        const verified = JSON.parse(sessionStorage.getItem('verifiedEmailSignIn') || 'null');
        return Boolean(
            verified &&
            verified.email === email &&
            Date.now() - Number(verified.verifiedAt) < 10 * 60 * 1000 &&
            auth.currentUser?.emailVerified &&
            String(auth.currentUser.email || '').trim().toLowerCase() === email
        );
    } catch (error) {
        console.error('Không thể kiểm tra trạng thái xác minh email:', error);
        return false;
    }
}

async function requestDepartmentEmailLink(user, email) {
    const pendingLogin = { userId: user.key, email, requestedAt: Date.now() };
    const actionCodeSettings = {
        url: `${window.location.origin}${window.location.pathname}`,
        handleCodeInApp: true
    };
    localStorage.setItem('emailForSignIn', email);
    localStorage.setItem('pendingDepartmentEmailLogin', JSON.stringify(pendingLogin));
    try {
        await sendSignInLinkToEmail(auth, email, actionCodeSettings);
    } catch (error) {
        localStorage.removeItem('emailForSignIn');
        localStorage.removeItem('pendingDepartmentEmailLogin');
        throw error;
    }
}

async function createPendingAccessRequest(user, email) {
    const requestRef = ref(db, `accessRequests/${user.key}`);
    let blocked = false;
    const result = await runTransaction(requestRef, existing => {
        if (existing?.status === 'blocked') {
            blocked = true;
            return;
        }
        if (['approved', 'pending'].includes(existing?.status) &&
            String(existing.email || '').trim().toLowerCase() === email) {
            return existing;
        }
        const requestedAt = Date.now();
        return {
            ...(existing || {}),
            userId: user.key,
            userName: String(user.name || 'Tài khoản Phòng Ban'),
            email,
            role: 'department',
            status: 'pending',
            emailVerified: false,
            verificationRequestedAt: requestedAt,
            requestedAt
        };
    });
    if (blocked) {
        const error = new Error('Tài khoản đang bị chặn.');
        error.code = 'ACCESS_BLOCKED';
        throw error;
    }
    if (!result.committed) throw new Error('Không thể tạo yêu cầu truy cập. Vui lòng thử lại.');
}

function watchForAccessApproval(user, email) {
    if (accessApprovalUnsubscribe) accessApprovalUnsubscribe();
    approvalRedirectInProgress = false;

    accessApprovalUnsubscribe = onValue(ref(db, `accessRequests/${user.key}`), snapshot => {
        let activeSession = null;
        try {
            activeSession = JSON.parse(sessionStorage.getItem('user') || 'null');
        } catch (error) {
            console.error('Không thể đọc phiên đăng nhập hiện tại:', error);
        }
        const isActiveSession = activeSession?.key === user.key;
        if (!snapshot.exists()) {
            if (isActiveSession) {
                logout();
                showLoginMessage('Không tìm thấy quyền truy cập của tài khoản. Vui lòng liên hệ Quản trị viên.');
            }
            return;
        }
        const request = snapshot.val();
        const authUser = auth.currentUser;
        const requestEmail = String(request.email || '').trim().toLowerCase();
        if (request.status === 'blocked' || (isActiveSession &&
            (request.status !== 'approved' || request.emailVerified !== true ||
                requestEmail !== email || !authUser?.emailVerified ||
                String(authUser.email || '').trim().toLowerCase() !== email))) {
            const wasActiveSession = isActiveSession;
            if (accessApprovalUnsubscribe) {
                accessApprovalUnsubscribe();
                accessApprovalUnsubscribe = null;
            }
            sessionStorage.removeItem('verifiedEmailSignIn');
            logout();
            showLoginMessage(wasActiveSession
                ? 'Quyền truy cập tài khoản đã bị Admin chặn hoặc thu hồi. Vui lòng liên hệ Quản trị viên.'
                : 'Tài khoản này đang bị Admin chặn truy cập. Vui lòng liên hệ Quản trị viên.');
            return;
        }
        if (isActiveSession) return;
        if (approvalRedirectInProgress) return;
        if (request?.status !== 'approved' ||
            requestEmail !== email ||
            request.emailVerified !== true ||
            !authUser?.emailVerified ||
            String(authUser.email || '').trim().toLowerCase() !== email) {
            return;
        }

        approvalRedirectInProgress = true;
        if (accessApprovalUnsubscribe) {
            accessApprovalUnsubscribe();
            accessApprovalUnsubscribe = null;
        }
        get(ref(db, 'users')).then(usersSnap => {
            const users = (usersSnap.exists() ? normalizeLoginUsers(usersSnap.val()) : {}) || {};
            const currentUser = users[user.key];
            if (!currentUser || currentUser.role !== 'department' ||
                String(currentUser.pin) !== String(user.pin) ||
                String(currentUser.email || '').trim().toLowerCase() !== email) {
                approvalRedirectInProgress = false;
                showLoginMessage('Thông tin tài khoản đã thay đổi. Vui lòng đăng nhập lại.');
                return;
            }
            const approvedUser = { key: user.key, ...currentUser };
            return recordSuccessfulLogin(approvedUser, 'Ứng dụng')
                .catch(logError => console.error('Không thể lưu nhật ký đăng nhập ứng dụng:', logError))
                .then(() => {
                    sessionStorage.removeItem('verifiedEmailSignIn');
                    enterApplication(approvedUser);
                });
        }).catch(error => {
            approvalRedirectInProgress = false;
            console.error('Không thể xác minh quyền truy cập đã duyệt:', error);
            showLoginMessage(`Không thể kiểm tra quyền truy cập vừa được duyệt. ${describeLoginError(error)}`);
        });
    }, error => {
        accessApprovalUnsubscribe = null;
        console.error('Không thể theo dõi trạng thái duyệt truy cập:', error);
        showLoginMessage(`Không thể theo dõi yêu cầu duyệt. ${describeLoginError(error)}`);
    });
}

async function createAccessRequestAfterEmailVerification(user, email) {
    const requestRef = ref(db, `accessRequests/${user.key}`);
    let blocked = false;
    const verifiedAt = Date.now();
    const result = await runTransaction(requestRef, current => {
        if (current?.status === 'blocked') {
            blocked = true;
            return;
        }
        const sameEmail = String(current?.email || '').trim().toLowerCase() === email;
        const request = sameEmail ? current : {
            userId: user.key,
            userName: String(user.name || 'Tài khoản Phòng Ban'),
            email,
            role: 'department',
            requestedAt: verifiedAt
        };
        return {
            ...request,
            emailVerified: true,
            emailVerifiedAt: verifiedAt,
            ...(request.status === 'approved' ? {} : { status: 'pending' })
        };
    });
    if (blocked) {
        const error = new Error('Tài khoản đang bị chặn.');
        error.code = 'ACCESS_BLOCKED';
        throw error;
    }
    if (!result.committed) throw new Error('Không thể cập nhật yêu cầu truy cập. Vui lòng thử lại.');

    const accessRequest = result.snapshot.val();
    if (accessRequest?.status === 'approved' &&
        String(accessRequest.email || '').trim().toLowerCase() === email &&
        accessRequest.emailVerified === true) {
        try {
            await recordSuccessfulLogin(user, 'Ứng dụng');
        } catch (logError) {
            console.error('Không thể lưu nhật ký đăng nhập ứng dụng:', logError);
        }
        enterApplication(user);
        return;
    }
    watchForAccessApproval(user, email);
    showLoginMessage('Đang chờ Quản trị viên xác minh yêu cầu truy cập. Trang chính sẽ mở tự động sau khi Admin duyệt.');
}

async function completeEmailLinkSignIn(email) {
    if (!email) {
        showLoginMessage('Vui lòng nhập email đã nhận liên kết xác minh.');
        setLoginAuthFieldsVisible(true);
        loginEmailInput.focus();
        return;
    }

    completeEmailLinkBtn.disabled = true;
    showLoginMessage('Đang xác minh liên kết email...');
    try {
        const credential = await signInWithEmailLink(auth, email, window.location.href);
        const verifiedEmail = String(credential.user.email || '').trim().toLowerCase();
        if (!credential.user.emailVerified || verifiedEmail !== email) {
            throw new Error('Email đăng nhập không khớp hoặc chưa được Firebase xác minh.');
        }

        sessionStorage.setItem('verifiedEmailSignIn', JSON.stringify({
            email: verifiedEmail,
            verifiedAt: Date.now()
        }));
        history.replaceState({}, document.title, window.location.pathname);
        completeEmailLinkBtn.hidden = true;
        loginEmailInput.value = verifiedEmail;

        let pendingLogin = null;
        try {
            pendingLogin = JSON.parse(localStorage.getItem('pendingDepartmentEmailLogin') || 'null');
        } catch (error) {
            console.error('Không thể đọc yêu cầu đăng nhập đang chờ:', error);
        }
        localStorage.removeItem('emailForSignIn');
        localStorage.removeItem('pendingDepartmentEmailLogin');

        if (pendingLogin?.userId && pendingLogin.email === verifiedEmail &&
            Date.now() - Number(pendingLogin.requestedAt) < 30 * 60 * 1000) {
            const usersSnap = await get(ref(db, 'users'));
            const users = (usersSnap.exists() ? normalizeLoginUsers(usersSnap.val()) : {}) || {};
            const user = users[pendingLogin.userId];
            if (user?.role === 'department' &&
                String(user.email || '').trim().toLowerCase() === verifiedEmail) {
                await createAccessRequestAfterEmailVerification(
                    { key: pendingLogin.userId, ...user },
                    verifiedEmail
                );
                return true;
            }
        }
        showLoginMessage('Email đã được Firebase xác minh. Nhập PIN để tiếp tục đăng nhập.');
    } catch (error) {
        console.error('Không thể xác minh liên kết đăng nhập email:', error);
        if (error?.code === 'ACCESS_BLOCKED') {
            sessionStorage.removeItem('verifiedEmailSignIn');
            signOut(auth).catch(signOutError => console.error('Không thể kết thúc phiên Firebase bị chặn:', signOutError));
        }
        showLoginMessage(describeLoginError(error));
        completeEmailLinkBtn.hidden = true;
        localStorage.removeItem('emailForSignIn');
        localStorage.removeItem('pendingDepartmentEmailLogin');
        history.replaceState({}, document.title, window.location.pathname);
        return false;
    } finally {
        completeEmailLinkBtn.disabled = false;
    }
    return true;
}

async function handleEmailLinkOnPageLoad() {
    if (!isSignInWithEmailLink(auth, window.location.href)) return;
    const savedEmail = localStorage.getItem('emailForSignIn') || '';
    if (!savedEmail) {
        setLoginAuthFieldsVisible(true);
        completeEmailLinkBtn.hidden = false;
        showLoginMessage('Nhập email đã nhận liên kết rồi chọn “Hoàn tất xác minh email”.');
        return false;
    }
    return await completeEmailLinkSignIn(savedEmail.trim().toLowerCase());
}

const emailLinkHandlingPromise = Promise.resolve(false);

async function attemptLogin(pin) {
    if (loginInProgress) return;
    loginInProgress = true;
    showLoginMessage('');
    enteredPin = '';
    updatePinDots();
    let loginMessage = '';
    try {
        showLoading();
        const matched = await apiPinLogin(pin);
        verifiedAdminUid = null;
        enterApplication(matched);
    } catch (err) {
        console.error(err);
        if (err?.code === 'SUPERADMIN_REQUIRES_PASSWORD') {
            setLoginAuthFieldsVisible(true);
            loginMessage = err.message || 'Quản trị viên cấp cao đăng nhập bằng Email/Password ở mục bên dưới.';
        } else {
            loginMessage = describeLoginError(err);
        }
    } finally {
        hideLoading();
        loginInProgress = false;
        if (adminPasswordInput) adminPasswordInput.value = '';
        if (loginMessage) {
            onLoginFail();
            showLoginMessage(loginMessage);
        }
    }
}

// Xử lý đăng nhập thất bại: Hiển hiệu ứng râm lắc và xoá PIN
function onLoginFail() {
    // flash and clear
    pinDotsEl.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 200 });
    enteredPin = '';
    updatePinDots();
}

kpButtons.forEach(b => {
    b.addEventListener('click', () => {
        const k = b.dataset.key;
        if (!k) return;
        if (enteredPin.length >= 4) return;
        enteredPin += String(k);
        updatePinDots();
        if (enteredPin.length === 4) setTimeout(() => attemptLogin(enteredPin), 120);
    });
});

// Keyboard input support
document.addEventListener('keydown', (e) => {
    const key = e.key;
    if (!loginOverlay.classList.contains('hidden')) {
        if (e.target === loginEmailInput || e.target === adminPasswordInput) {
            if (key === 'Enter' && enteredPin.length === 4) {
                e.preventDefault();
                attemptLogin(enteredPin);
            }
            return;
        }
        // Only when login overlay is visible
        if (key >= '0' && key <= '9') {
            if (enteredPin.length >= 4) return;
            enteredPin += key;
            updatePinDots();
            if (enteredPin.length === 4) setTimeout(() => attemptLogin(enteredPin), 120);
        } else if (key.toLowerCase() === 'c') {
            enteredPin = '';
            updatePinDots();
        } else if (key === 'Backspace') {
            e.preventDefault();
            enteredPin = enteredPin.slice(0, -1);
            updatePinDots();
        } else if (key === 'Enter') {
            e.preventDefault();
            if (enteredPin.length === 4) attemptLogin(enteredPin);
        }
    }
});

if (kpClear) kpClear.onclick = () => { enteredPin = ''; updatePinDots(); };
if (kpBack) kpBack.onclick = () => { enteredPin = enteredPin.slice(0, -1); updatePinDots(); };
loginToastCloseBtn.addEventListener('click', dismissLoginToast);
superAdminLoginBtn.addEventListener('click', loginSuperAdmin);
loginAuthToggle.addEventListener('click', () => {
    setLoginAuthFieldsVisible(loginAuthFields.hidden, !loginAuthFields.hidden);
});

[loginEmailInput, adminPasswordInput].forEach(input => {
    input.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            loginSuperAdmin();
        }
    });
});

// Cập nhập hiển thị tên user đăng nhập
function updateUserDisplay() {
    const savedUser = sessionStorage.getItem('user');
    if (savedUser) {
        try {
            const u = JSON.parse(savedUser);
            const userName = document.getElementById('userName');
            if (userName) userName.innerText = u.name || 'User';
        } catch (e) { }
    }
}

// Lấy role của user đang đăng nhập (admin, superadmin, hoặc member)
function getLoggedInUserRole() {
    const savedUser = sessionStorage.getItem('user');
    if (savedUser) {
        try {
            const u = JSON.parse(savedUser);
            return u.role || 'member';
        } catch (e) { }
    }
    return null;
}

// Kiểm trá và trả về true/false dựa trên role
function isMember() { return getLoggedInUserRole() === 'member'; }
function isAdmin() {
    const role = getLoggedInUserRole();
    return role === 'admin' || role === 'department' ||
        (role === 'superadmin' && verifiedAdminUid === auth.currentUser?.uid);
}

/** Ẩn nút ☰ Menu khi sidebar đang mở (không đè chữ tiêu đề); member không thấy nút. */
function syncMenuToggleVisibility() {
    if (!menuToggleBtn) return;
    if (!isAdmin()) {
        menuToggleBtn.style.display = 'none';
        if (sideMenuPanel) sideMenuPanel.classList.remove('show');
        menuDetailModals.forEach(closeMenuDetailModal);
        scheduleLoadToken++;
        nbItLoadToken++;
        return;
    }
    const panelOpen = sideMenuPanel && sideMenuPanel.classList.contains('show');
    menuToggleBtn.style.display = panelOpen ? 'none' : 'inline-block';
}

// Lấy chuỗi ngày hôm nay (YYYY-MM-DD)
function getTodayString() {
    const today = new Date();
    const y = today.getFullYear();
    const m = today.getMonth();
    const d = today.getDate();
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

// Kiểm trá quyền: Thành viên chỉ được xem công việc hôm nay
function checkMemberAccess(dateStr) {
    if (isMember() && dateStr !== getTodayString()) {
        showCustomAlert('👤 Thành viên chỉ được xem công việc của ngày hôm nay');
        return false;
    }
    return true;
}

// Ẩn/Hiện UI dựa trên role khi app khởi động
function applyRolePermissions() {
    const isReadOnlyRole = !isAdmin();
    const isDepartment = getLoggedInUserRole() === 'department';

    // Ẩn nút toggle menu cho member; khi sidebar mở cũng ẩn để không đè tiêu đề
    syncMenuToggleVisibility();
    document.querySelectorAll('#calendarManagementModal .work-schedule-section').forEach(button => {
        button.style.display = isDepartment ? 'none' : '';
    });

    // Ẩn nút lựa chọn NB cho member
    if (selectNbDayBtn) selectNbDayBtn.style.display = isReadOnlyRole ? 'none' : 'inline-block';
    // Ẩn nút lựa chọn NL cho member
    if (selectNlDayBtn) selectNlDayBtn.style.display = isReadOnlyRole ? 'none' : 'inline-block';

    // Ẩn nút nhân bản công việc cho member
    const duplicateDayBtn = document.getElementById('duplicateDayBtn');
    if (duplicateDayBtn) duplicateDayBtn.style.display = isReadOnlyRole ? 'none' : 'inline-block';

    // Ẩn dropdown xóa cho member
    const deleteSelectMain = document.getElementById('deleteSelectMain');
    if (deleteSelectMain) deleteSelectMain.style.display = isReadOnlyRole ? 'none' : 'inline-block';
    if (deleteSelect) deleteSelect.style.display = isReadOnlyRole ? 'none' : 'inline-block';
    syncMobileDeleteActionVisibility();

    // Ẩn label + dropdown chọn tuần cho member
    const weekLabel = Array.from(document.querySelectorAll('label')).find(l => l.textContent.includes('Chọn tuần'));
    const weekSelect = document.getElementById('weekSelect');
    if (weekLabel) weekLabel.style.display = isReadOnlyRole ? 'none' : '';
    if (weekSelect) weekSelect.style.display = isReadOnlyRole ? 'none' : '';

    // Ẩn label + select chọn tháng cho member
    const monthPickerLabel = Array.from(document.querySelectorAll('label')).find(l => l.textContent.includes('Chọn tháng'));
    const monthPicker = document.getElementById('monthPicker');
    if (monthPickerLabel) monthPickerLabel.style.display = isReadOnlyRole ? 'none' : '';
    if (monthPicker) monthPicker.style.display = isReadOnlyRole ? 'none' : '';

    // Ẩn nút chuyển tháng cho member
    const prevBtn = document.getElementById('prevMonth');
    const nextBtn = document.getElementById('nextMonth');
    if (prevBtn) prevBtn.style.display = isReadOnlyRole ? 'none' : '';
    if (nextBtn) nextBtn.style.display = isReadOnlyRole ? 'none' : '';

    // Ẩn nút action trong bảng công việc cho member
    if (isReadOnlyRole) {
        document.querySelectorAll('.btn-edit, .btn-duplicate, .btn-delete, .btn-move-up, .btn-move-down').forEach(btn => {
            btn.style.display = 'none';
        });
    }
}

// Đăng xuất: Xóa session và quảy lại trang đăng nhập
function logout() {
    verifiedAdminUid = null;
    if (taskDayUnsubscribe) {
        taskDayUnsubscribe();
        taskDayUnsubscribe = null;
    }
    if (taskReminderUnsubscribe) {
        taskReminderUnsubscribe();
        taskReminderUnsubscribe = null;
    }
    clearTaskReminderTimers();
    if (accessApprovalUnsubscribe) {
        accessApprovalUnsubscribe();
        accessApprovalUnsubscribe = null;
    }
    approvalRedirectInProgress = false;
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('verifiedEmailSignIn');
    signOut(auth).catch(error => console.error('Không thể đăng xuất Firebase Authentication:', error));
    enteredPin = '';
    updatePinDots();
    if (sideMenuPanel) sideMenuPanel.classList.remove('show');
    menuDetailModals.forEach(menuModal => closeMenuDetailModal(menuModal, false));
    scheduleLoadToken++;
    nbItLoadToken++;
    if (scheduleList) scheduleList.replaceChildren();
    if (scheduleForm) setScheduleFormMode();
    if (scheduleDateInput) scheduleDateInput.value = getTodayString();
    document.getElementById('mainContent').style.display = 'none';
    loginOverlay.classList.remove('hidden');
}

// Bind nút logout
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) logoutBtn.onclick = logout;

// ========== SEARCH & FILTER FUNCTIONS ==========
async function searchTasks() {
    const requestId = ++taskSearchRequestId;
    if (taskDayUnsubscribe) {
        taskDayUnsubscribe();
        taskDayUnsubscribe = null;
    }
    // Always use the latest search input value on button click
    currentSearch.search = searchInput.value.trim().toLowerCase();
    currentSearch.period = searchPeriod.value;
    currentSearch.date = searchDate.value;
    currentSearch.month = searchMonth.value;
    currentSearch.year = searchYear.value;
    if (currentSearch.period === 'all' && !currentSearch.search) {
        // If no search, load normal selected date
        if (selectedDate) {
            const selectedDay = document.querySelector('#calendar .day.selected-day');
            if (selectedDay) {
                selectDate(selectedDate, selectedDay);
            } else {
                selectedDateTitle.innerText = `Công việc ngày ${formatDisplayDate(selectedDate)}`;
                loadTasks(selectedDate);
            }
        } else {
            const today = getTodayString();
            const todayCell = document.querySelector('#calendar .day.today');
            if (todayCell) {
                selectDate(today, todayCell);
            } else {
                selectedDate = today;
                selectedDateTitle.innerText = `Công việc ngày ${formatDisplayDate(today)}`;
                loadTasks(today);
            }
        }
        return;
    }

    // Load searched tasks
    await loadSearchedTasks(requestId);
}

async function clearSearch() {
    if (!searchInput) return;
    searchInput.value = '';
    currentSearch.search = '';
    updateClearSearchButton();
    await searchTasks();
}

function updateClearSearchButton() {
    if (clearSearchBtn) clearSearchBtn.hidden = !searchInput?.value;
}

async function loadSearchedTasks(requestId = ++taskSearchRequestId) {
    // Show loading
    loadingIndicator.style.display = 'block';

    try {
        const uid = getCurrentUserId();
        if (!uid) return;

        let tasks = [];

        if (currentSearch.period === 'all') {
            // Load all tasks
            const r = ref(db, `tasks/${uid}`);
            const snap = await get(r);
            if (snap.exists()) {
                snap.forEach(yearSnap => {
                    const year = yearSnap.key;
                    yearSnap.forEach(monthSnap => {
                        const month = monthSnap.key;
                        monthSnap.forEach(weekSnap => {
                            const week = weekSnap.key;
                            weekSnap.forEach(dateSnap => {
                                const date = dateSnap.key;
                                dateSnap.forEach(taskSnap => {
                                    const task = taskSnap.val();
                                    tasks.push({
                                        id: taskSnap.key,
                                        ...task,
                                        date: date,
                                        week: week,
                                        month: month,
                                        year: year
                                    });
                                });
                            });
                        });
                    });
                });
            }
        } else {
            // Load tasks for specific period
            let paths = [];
            if (currentSearch.period === 'day' && currentSearch.date) {
                const [y, m, d] = currentSearch.date.split('-');
                const w = getWeekNumber(currentSearch.date);
                const directPath = `${y}/${m}/${w}/${currentSearch.date}`;
                paths = [directPath];

                // Nếu không có dữ liệu tại đường dẫn theo tuần chuẩn, quét toàn bộ tháng để tìm ngày đó.
                const directSnap = await get(ref(db, `tasks/${uid}/${directPath}`));
                if (!directSnap.exists()) {
                    const monthSnap = await get(ref(db, `tasks/${uid}/${y}/${m}`));
                    if (monthSnap.exists()) {
                        monthSnap.forEach(weekSnap => {
                            weekSnap.forEach(dateSnap => {
                                if (dateSnap.key === currentSearch.date) {
                                    paths.push(`${y}/${m}/${weekSnap.key}/${dateSnap.key}`);
                                }
                            });
                        });
                    }
                }
            } else if (currentSearch.period === 'week' && currentSearch.date) {
                // For week, use the week containing the selected date
                const [y, m, d] = currentSearch.date.split('-');
                const w = getWeekNumber(currentSearch.date);
                paths = [`${y}/${m}/${w}`];
            } else if (currentSearch.period === 'month' && currentSearch.month) {
                const [y, m] = currentSearch.month.split('-');
                // Load all weeks in month
                const r = ref(db, `tasks/${uid}/${y}/${m}`);
                const snap = await get(r);
                if (snap.exists()) {
                    snap.forEach(weekSnap => {
                        paths.push(`${y}/${m}/${weekSnap.key}`);
                    });
                }
            } else if (currentSearch.period === 'year' && currentSearch.year) {
                const y = currentSearch.year;
                // Load all months in year
                const r = ref(db, `tasks/${uid}/${y}`);
                const snap = await get(r);
                if (snap.exists()) {
                    snap.forEach(monthSnap => {
                        const m = monthSnap.key;
                        monthSnap.forEach(weekSnap => {
                            paths.push(`${y}/${m}/${weekSnap.key}`);
                        });
                    });
                }
            }

            // Load tasks from paths
            for (const path of paths) {
                const r = ref(db, `tasks/${uid}/${path}`);
                const snap = await get(r);
                if (!snap.exists()) continue;

                const levels = path.split('/');
                if (levels.length === 4) {
                    // path: year/month/week/date -> snapshot contains task entries
                    const [y, m, w, date] = levels;
                    snap.forEach(taskSnap => {
                        const task = taskSnap.val();
                        tasks.push({
                            id: taskSnap.key,
                            ...task,
                            date: date,
                            week: w,
                            month: m,
                            year: y
                        });
                    });
                } else if (levels.length === 3) {
                    // path: year/month/week -> snapshot contains dates
                    const [y, m, w] = levels;
                    snap.forEach(dateSnap => {
                        const date = dateSnap.key;
                        dateSnap.forEach(taskSnap => {
                            const task = taskSnap.val();
                            tasks.push({
                                id: taskSnap.key,
                                ...task,
                                date: date,
                                week: w,
                                month: m,
                                year: y
                            });
                        });
                    });
                }
            }
        }

        // Apply text search filter
        if (currentSearch.search) {
            tasks = tasks.filter(task =>
                (task.content && task.content.toLowerCase().includes(currentSearch.search)) ||
                (task.description && task.description.toLowerCase().includes(currentSearch.search)) ||
                (task.requester && task.requester.toLowerCase().includes(currentSearch.search)) ||
                (task.unit && task.unit.toLowerCase().includes(currentSearch.search)) ||
                (task.assignee && task.assignee.toLowerCase().includes(currentSearch.search)) ||
                (task.result && task.result.toLowerCase().includes(currentSearch.search)) ||
                (task.direction && task.direction.toLowerCase().includes(currentSearch.search)) ||
                (task.note && task.note.toLowerCase().includes(currentSearch.search))
            );
        }

        if (requestId !== taskSearchRequestId) return;

        // Render searched tasks
        renderSearchedTasks(tasks);

    } catch (error) {
        if (requestId !== taskSearchRequestId) return;
        console.error('Error loading searched tasks:', error);
        await showCustomAlert('Lỗi khi tải công việc đã tìm kiếm');
    } finally {
        if (requestId === taskSearchRequestId) loadingIndicator.style.display = 'none';
    }
}

function appendTaskMobileCard(row) {
    const cells = Array.from(row.cells);
    if (cells.length < 15) return;

    const fieldLabels = [
        'Chọn',
        'STT',
        'Công việc',
        'Mô tả',
        'Người yêu cầu',
        'Đơn vị',
        'Phụ trách',
        'Ngày bắt đầu',
        'Ngày kết thúc',
        'Kết quả',
        'Hướng xử lý',
        'Trạng thái',
        '% Hoàn thành',
        'Ghi chú',
        'Hành động'
    ];
    const sourceCheckbox = cells[0].querySelector('.task-checkbox');
    const sourceStatus = cells[11].querySelector('select');
    const mobileCell = document.createElement('td');
    mobileCell.className = 'task-mobile-cell';
    mobileCell.colSpan = cells.length;

    const card = document.createElement('article');
    card.className = 'task-mobile-card';

    const heading = document.createElement('div');
    heading.className = 'task-mobile-card-heading';
    const selection = document.createElement('div');
    selection.className = 'task-mobile-card-selection';
    if (sourceCheckbox) {
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-card-checkbox';
        checkbox.setAttribute('aria-label', `Chọn công việc ${cells[2].textContent.trim()}`);
        checkbox.checked = sourceCheckbox.checked;
        checkbox.disabled = sourceCheckbox.disabled;
        checkbox.addEventListener('change', () => {
            sourceCheckbox.checked = checkbox.checked;
            sourceCheckbox.dispatchEvent(new Event('change', { bubbles: true }));
        });
        sourceCheckbox.addEventListener('change', () => {
            checkbox.checked = sourceCheckbox.checked;
        });
        selection.appendChild(checkbox);
    }

    const date = document.createElement('span');
    date.className = 'task-mobile-card-date';
    const taskDate = sourceCheckbox?.dataset.date || selectedDate;
    date.textContent = taskDate ? formatDisplayDate(taskDate) : '';
    selection.appendChild(date);

    const sourceStatusText = sourceStatus ? sourceStatus.value : cells[11].textContent.trim();
    let status;
    if (sourceStatus) {
        status = sourceStatus.cloneNode(true);
        status.value = sourceStatus.value;
        status.classList.add('task-mobile-card-status');
        status.setAttribute('aria-label', 'Trạng thái');
        status.disabled = sourceStatus.disabled;
        status.addEventListener('change', () => {
            sourceStatus.value = status.value;
            sourceStatus.dispatchEvent(new Event('change', { bubbles: true }));
        });
        sourceStatus.addEventListener('change', () => {
            status.value = sourceStatus.value;
            status.className = `task-mobile-card-status ${statusClass(sourceStatus.value)}`;
        });
    } else {
        status = document.createElement('span');
        status.className = `task-mobile-card-status ${statusClass(sourceStatusText || 'Chưa bắt đầu')}`;
        status.textContent = sourceStatusText;
    }
    const headingActions = document.createElement('div');
    headingActions.className = 'task-mobile-card-heading-actions';
    const reminderBadge = cells[2].querySelector('.task-reminder-badge');
    if (reminderBadge) headingActions.appendChild(reminderBadge.cloneNode(true));
    headingActions.appendChild(status);
    heading.append(selection, headingActions);

    const createSummaryField = (labelText, valueText, className) => {
        const field = document.createElement('div');
        field.className = `task-mobile-card-field ${className}`;
        const label = document.createElement('span');
        label.className = 'task-mobile-card-field-label';
        label.textContent = labelText;
        const value = document.createElement('span');
        value.className = 'task-mobile-card-field-value';
        appendEmployeeSearchHighlights(value, valueText, currentSearch.search);
        field.append(label, value);
        return field;
    };

    const taskTitleText = cells[2].querySelector('.task-name')?.textContent.trim() || cells[2].textContent.trim();
    const title = createSummaryField('Công việc', taskTitleText || 'Chưa có tên công việc', 'task-mobile-card-title');
    const titleValue = title.querySelector('.task-mobile-card-field-value');
    cells[2].querySelectorAll('.priority-badge, .category-badge').forEach(badge => {
        titleValue.appendChild(badge.cloneNode(true));
    });
    const description = createSummaryField('Mô tả', cells[3].textContent.trim() || 'Chưa có mô tả', 'task-mobile-card-description');
    const requester = createSummaryField('Người yêu cầu', cells[4].textContent.trim() || 'Chưa có thông tin', 'task-mobile-card-requester');
    const unit = createSummaryField('Đơn vị', cells[5].textContent.trim() || 'Chưa có thông tin', 'task-mobile-card-unit');
    const assignee = createSummaryField('Phụ trách', cells[6].textContent.trim() || 'Chưa có thông tin', 'task-mobile-card-assignee');
    const assigneeValue = assignee.querySelector('.task-mobile-card-field-value');
    const assignees = parseScheduleAssignees(cells[6].textContent);
    if (assignees.length) {
        assigneeValue.replaceChildren();
        assignees.forEach(person => {
            const personElement = document.createElement('span');
            personElement.className = 'task-mobile-card-assignee-person';
            appendEmployeeSearchHighlights(personElement, person, currentSearch.search);
            assigneeValue.appendChild(personElement);
        });
    }
    const result = createSummaryField('Kết quả', cells[9].textContent.trim() || 'Chưa có thông tin', 'task-mobile-card-result');
    const completion = createSummaryField('% Hoàn thành', cells[12].textContent.trim() || 'Chưa cập nhật', 'task-mobile-card-completion');

    const details = document.createElement('details');
    details.className = 'task-mobile-card-details';
    details.addEventListener('toggle', () => {
        row.classList.toggle('task-details-open', details.open);
    });
    const summary = document.createElement('summary');
    summary.textContent = 'Xem chi tiết';
    const detailList = document.createElement('dl');
    detailList.className = 'task-mobile-card-detail-list';
    const primaryIndexes = new Set([0, 1, 2, 3, 4, 5, 6, 9, 11, 12, 14]);
    cells.forEach((cell, index) => {
        if (primaryIndexes.has(index)) return;
        const item = document.createElement('div');
        item.className = 'task-mobile-card-detail';
        const label = document.createElement('dt');
        label.textContent = fieldLabels[index];
        const value = document.createElement('dd');
        cell.childNodes.forEach(node => value.appendChild(node.cloneNode(true)));
        item.append(label, value);
        detailList.appendChild(item);
    });
    details.append(summary, detailList);

    const actions = document.createElement('div');
    actions.className = 'task-mobile-card-actions';
    cells[14].querySelectorAll('button').forEach(button => {
        const mobileButton = button.cloneNode(true);
        mobileButton.addEventListener('click', () => {
            if (!button.disabled) button.click();
        });
        actions.appendChild(mobileButton);
    });

    card.append(heading, title, description, requester, unit, assignee, result, completion, details, actions);
    mobileCell.appendChild(card);
    row.appendChild(mobileCell);
}

function renderSearchedTasks(tasks) {
    if (searchFilterSection) {
        searchFilterSection.style.display = '';
        searchFilterSection.classList.remove('task-toolbar-empty-day');
        searchFilterSection.parentElement.classList.remove('task-day-header-empty');
    }

    taskTable.innerHTML = '';

    if (tasks.length === 0) {
        taskTable.innerHTML = '<tr><td colspan="100" style="text-align: center; padding: 20px;">Không có công việc nào phù hợp với tìm kiếm</td></tr>';
        return;
    }

    let i = 1;
    tasks.forEach(task => {
        const row = document.createElement('tr');

        // Checkbox
        const checkboxCell = document.createElement('td');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.setAttribute('data-key', task.id);
        checkbox.setAttribute('data-year', task.year);
        checkbox.setAttribute('data-month', task.month);
        checkbox.setAttribute('data-week', task.week);
        checkbox.setAttribute('data-date', task.date);
        checkboxCell.appendChild(checkbox);
        row.appendChild(checkboxCell);

        // STT
        const sttCell = document.createElement('td');
        sttCell.textContent = i++;
        row.appendChild(sttCell);

        // Content
        const contentCell = document.createElement('td');
        const taskName = document.createElement('span');
        taskName.className = 'task-name';
        taskName.textContent = task.content || '';
        contentCell.appendChild(taskName);
        contentCell.insertAdjacentHTML('beforeend', `${getTaskCategoryPriorityMarkup(task)}${getTaskReminderMarkup(task)}`);
        row.appendChild(contentCell);

        // Description
        const descCell = document.createElement('td');
        descCell.textContent = task.description || '';
        row.appendChild(descCell);

        // Requester
        const reqCell = document.createElement('td');
        reqCell.textContent = task.requester || '';
        row.appendChild(reqCell);

        // Unit
        const unitCell = document.createElement('td');
        unitCell.textContent = task.unit || '';
        row.appendChild(unitCell);

        // Assignee
        const assignCell = document.createElement('td');
        assignCell.textContent = task.assignee || '';
        row.appendChild(assignCell);

        // Start Date
        const startCell = document.createElement('td');
        startCell.textContent = task.startDate || '';
        row.appendChild(startCell);

        // End Date
        const endCell = document.createElement('td');
        endCell.textContent = task.endDate || '';
        row.appendChild(endCell);

        // Result
        const resultCell = document.createElement('td');
        resultCell.textContent = task.result || '';
        row.appendChild(resultCell);

        // Hướng xử lý
        const directionCell = document.createElement('td');
        directionCell.textContent = task.direction || '';
        row.appendChild(directionCell);

        // Status
        const statusCell = document.createElement('td');
        statusCell.textContent = task.status || '';
        row.appendChild(statusCell);

        // Completion
        const compCell = document.createElement('td');
        compCell.textContent = task.completion || '';
        row.appendChild(compCell);

        // Note
        const noteCell = document.createElement('td');
        noteCell.textContent = task.note || '';
        row.appendChild(noteCell);

        // Actions
        const actionsCell = document.createElement('td');
        const actionButtons = document.createElement('div');
        actionButtons.className = 'task-actions';
        if (isAdmin()) {
            const editBtn = document.createElement('button');
            editBtn.className = 'btn-edit icon-action';
            editBtn.setAttribute('aria-label', 'Sửa');
            editBtn.onclick = async () => {
                if (!isAdmin()) {
                    await showCustomAlert('Bạn không có quyền chỉnh sửa công việc');
                    return;
                }
                openModal("Chỉnh sửa công việc", task.id, task);
            };
            actionButtons.appendChild(editBtn);

            const duplicateBtn = document.createElement('button');
            duplicateBtn.className = 'btn-duplicate icon-action';
            duplicateBtn.setAttribute('aria-label', 'Nhân bản');
            duplicateBtn.onclick = async () => {
                if (!isAdmin()) {
                    await showCustomAlert('Bạn không có quyền nhân bản công việc');
                    return;
                }

                const confirmDup = await showCustomConfirm("Bạn có muốn nhân bản công việc này không?");
                if (!confirmDup) return;

                // Sao chép thông tin công việc cần thiết
                const newTask = {
                    content: task.content,
                    description: task.description || '',
                    requester: task.requester || '',
                    unit: task.unit || '',
                    assignee: task.assignee || '',
                    startDate: task.startDate || '',
                    endDate: task.endDate || '',
                    result: task.result || '',
                    direction: task.direction || '',
                    completion: task.completion || '',
                    status: task.status || '',
                    note: task.note || '',
                    taskDate: task.taskDate || task.date
                };
                showLoading();
                try {
                    const [y, m] = task.date.split("-");
                    const w = getWeekNumber(task.date);
                    const newTaskRef = await push(tasksRef(y, m, w, task.date), newTask);
                    await recordTaskEdit('duplicated', newTask, task.date, newTaskRef.key, buildTaskSummaryDetails(newTask, 'Nhân bản từ kết quả tìm kiếm'));
                    await showCustomAlert("🔁 Đã nhân bản công việc!");
                } catch (e) {
                    console.error(e);
                    await showCustomAlert("❌ Lỗi khi nhân bản");
                } finally {
                    hideLoading();
                }
            };
            actionButtons.appendChild(duplicateBtn);

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn-delete icon-action';
            deleteBtn.setAttribute('aria-label', 'Xóa');
            deleteBtn.onclick = async () => {
                if (!isAdmin()) {
                    await showCustomAlert('Bạn không có quyền xóa công việc');
                    return;
                }

                const confirmDelete = await showCustomConfirm("Bạn có chắc muốn xóa công việc này không?");

                if (!confirmDelete) return;
                showLoading();

                try {
                    await remove(tasksRef(task.year, task.month, task.week, task.date, task.id));
                    await recordTaskEdit('deleted', task, task.date, task.id, buildTaskSummaryDetails(task, 'Đã xóa công việc'));
                    hideLoading();
                    // Reload searched tasks
                    await loadSearchedTasks();
                    await showCustomAlert("✅ Xóa công việc thành công!");
                } catch (error) {
                    hideLoading();
                    await showCustomAlert("❌ Có lỗi xảy ra khi xóa!");
                    console.error(error);
                }
            };
            actionButtons.appendChild(deleteBtn);
        }
        actionsCell.appendChild(actionButtons);
        row.appendChild(actionsCell);

        if (currentSearch.search) {
            [2, 3, 4, 5, 6, 9, 10, 13].forEach(index => {
                const cell = index === 2 ? row.cells[index].querySelector('.task-name') : row.cells[index];
                appendEmployeeSearchHighlights(cell, cell.textContent, currentSearch.search);
            });
        }
        appendTaskMobileCard(row);
        taskTable.appendChild(row);
    });

    // Update title
    let title = 'Kết quả tìm kiếm';
    if (currentSearch.period !== 'all') {
        if (currentSearch.period === 'day' && currentSearch.date) {
            title = `Công việc ngày ${formatDisplayDate(currentSearch.date)}`;
        } else if (currentSearch.period === 'week') {
            title = 'Công việc trong tuần';
        } else if (currentSearch.period === 'month' && currentSearch.month) {
            const [y, m] = currentSearch.month.split('-');
            title = `Công việc tháng ${m}/${y}`;
        } else if (currentSearch.period === 'year' && currentSearch.year) {
            title = `Công việc năm ${currentSearch.year}`;
        }

    }
    if (currentSearch.search) {
        title += ` (tìm: "${currentSearch.search}")`;
    }
    selectedDateTitle.innerText = title;

    // Hide add and delete controls when filtered
    const addBtn = document.getElementById('openAddModal');
    const expBtn = document.getElementById('exportBtn');
    const deleteDropdown = document.getElementById('deleteSelect');
    if (addBtn) addBtn.style.display = 'none';
    if (expBtn) expBtn.style.display = 'none';
    if (deleteDropdown) deleteDropdown.style.display = 'none';
    syncMobileDeleteActionVisibility();
}

// Mở / đóng sidebar menu (☰ Menu)
if (menuToggleBtn && sideMenuPanel) {
    menuToggleBtn.addEventListener('click', (e) => {
        if (!isAdmin()) return;
        e.stopPropagation();
        sideMenuPanel.classList.toggle('show');
        syncMenuToggleVisibility();
    });
}
if (menuCloseBtn && sideMenuPanel) {
    menuCloseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sideMenuPanel.classList.remove('show');
        syncMenuToggleVisibility();
    });
}

const menuDetailModals = Array.from(document.querySelectorAll('.menu-detail-modal'));

const equipmentLogFields = [
    'date',
    'senderUnit',
    'senderName',
    'senderEquipment',
    'senderCondition',
    'senderImage',
    'senderStatus',
    'recipientUnit',
    'recipientName',
    'recipientEquipment',
    'recipientCondition',
    'recipientImage',
    'recipientStatus',
    'note',
    'returnTransfer',
    'returnDate'
];
const equipmentLogStatusStyles = {
    'ĐÃ XỬ LÝ': { className: 'is-processed', background: '#ffc9c4', color: '#b42318' },
    'ĐANG XỬ LÝ': { className: 'is-processing', background: '#bfddf5', color: '#1762a5' },
    'CHƯA XỬ LÝ': { className: 'is-unprocessed', background: '#ffe5a6', color: '#795500' },
    'ĐÃ GỬI': { className: 'is-sent', background: '#147d52', color: '#fff' },
    'ĐANG GỬI': { className: 'is-sending', background: '#e7d0f5', color: '#7441a1' },
    'ĐÃ NHẬN': { className: 'is-received', background: '#1762ad', color: '#fff' },
    'CHẬM TIẾN ĐỘ': { className: 'is-delayed', background: '#e2e3e5', color: '#555b61' }
};
const equipmentLogCardPrimaryFields = [
    'senderUnit',
    'senderName',
    'recipientUnit',
    'recipientName'
];
const equipmentLogFieldLabels = {
    date: 'Ngày',
    senderUnit: 'Đơn vị gửi',
    senderName: 'Người gửi',
    senderEquipment: 'Thiết bị gửi',
    senderCondition: 'Tình trạng gửi',
    senderImage: 'Hình ảnh gửi',
    senderStatus: 'Trạng thái gửi',
    recipientUnit: 'Đơn vị nhận',
    recipientName: 'Người nhận',
    recipientEquipment: 'Thiết bị nhận',
    recipientCondition: 'Tình trạng nhận',
    recipientImage: 'Hình ảnh nhận',
    recipientStatus: 'Trạng thái nhận',
    note: 'Lưu ý',
    returnTransfer: 'Chuyển trả',
    returnDate: 'Ngày trả'
};
const equipmentLogPageSize = 50;
let equipmentLogPage = 1;
let equipmentLogRecords = [];
let equipmentRecipientConditionCustomized = false;
let equipmentRecipientEquipmentCustomized = false;
let equipmentRecipientImageCustomized = false;

function syncEquipmentLogStatusSelect(select) {
    const style = equipmentLogStatusStyles[select.value];
    select.style.backgroundColor = style?.background || '#fff';
    select.style.color = style?.color || '#1e293b';
}

function createEquipmentLogActionButtons(record) {
    const actions = document.createElement('div');
    actions.className = 'equipment-log-row-actions';
    const buttonDetails = [
        ['edit', '✎', 'Chỉnh Sửa nhật ký thiết bị', 'Chỉnh Sửa'],
        ['duplicate', '⧉', 'Nhân Bản nhật ký thiết bị', 'Nhân Bản'],
        ['delete', '🗑', 'Xóa nhật ký thiết bị', 'Xóa']
    ];
    buttonDetails.forEach(([action, icon, label, title]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.equipmentLogAction = action;
        button.dataset.equipmentLogId = record.id;
        button.textContent = icon;
        button.setAttribute('aria-label', label);
        button.title = title;
        actions.appendChild(button);
    });
    return actions;
}

function getEquipmentLogImageValue(record, field) {
    const value = record[field];
    if (
        field === 'recipientImage' &&
        !value &&
        record.recipientImageOverride !== true
    ) {
        return record.senderImage || '';
    }
    return value || '';
}

function appendEquipmentLogCardField(container, field, record) {
    const item = document.createElement('div');
    item.className = 'equipment-log-card-detail';
    const label = document.createElement('dt');
    label.textContent = equipmentLogFieldLabels[field];
    const value = document.createElement('dd');
    const fieldValue = String(
        field === 'senderImage' || field === 'recipientImage'
            ? getEquipmentLogImageValue(record, field)
            : record[field] || ''
    );
    if (field === 'senderImage' || field === 'recipientImage') {
        const imageLink = createImageLink(fieldValue, 'equipment-log-card-image');
        if (imageLink) value.appendChild(imageLink);
        else value.textContent = '—';
    } else {
        value.textContent = field === 'date' || field === 'returnDate'
            ? (fieldValue ? formatDisplayDate(fieldValue) : '—')
            : (fieldValue || '—');
    }
    item.append(label, value);
    container.appendChild(item);
}

function appendEquipmentLogCard(container, record) {
    const card = document.createElement('article');
    card.className = 'equipment-log-card';

    const heading = document.createElement('div');
    heading.className = 'equipment-log-card-heading';
    const date = document.createElement('span');
    date.className = 'equipment-log-card-date';
    date.textContent = record.date ? formatDisplayDate(record.date) : '—';
    heading.appendChild(date);

    const statuses = document.createElement('div');
    statuses.className = 'equipment-log-card-statuses';
    ['senderStatus', 'recipientStatus'].forEach(field => {
        const status = document.createElement('span');
        status.className = 'equipment-log-status';
        const statusStyle = equipmentLogStatusStyles[record[field]];
        if (statusStyle) status.classList.add(statusStyle.className);
        status.textContent = `${field === 'senderStatus' ? 'Gửi' : 'Nhận'}: ${record[field] || '—'}`;
        statuses.appendChild(status);
    });
    heading.appendChild(statuses);

    const title = document.createElement('h3');
    title.className = 'equipment-log-card-title';
    title.textContent = `${record.senderEquipment || 'Thiết bị gửi'} → ${record.recipientEquipment || 'Thiết bị nhận'}`;

    const primaryFields = document.createElement('div');
    equipmentLogCardPrimaryFields.forEach(field => {
        const item = document.createElement('div');
        item.className = 'equipment-log-card-field';
        const label = document.createElement('span');
        label.className = 'equipment-log-card-field-label';
        label.textContent = equipmentLogFieldLabels[field];
        const value = document.createElement('span');
        value.className = 'equipment-log-card-field-value';
        value.textContent = record[field] || '—';
        item.append(label, value);
        primaryFields.appendChild(item);
    });

    const details = document.createElement('details');
    details.className = 'equipment-log-card-details';
    const summary = document.createElement('summary');
    summary.textContent = 'Xem thêm';
    details.addEventListener('toggle', () => {
        summary.textContent = details.open ? 'Thu gọn' : 'Xem thêm';
    });
    const detailList = document.createElement('dl');
    detailList.className = 'equipment-log-card-detail-list';
    equipmentLogFields.forEach(field => {
        if (
            field === 'date' ||
            field === 'senderEquipment' ||
            field === 'recipientEquipment' ||
            field === 'senderStatus' ||
            field === 'recipientStatus' ||
            equipmentLogCardPrimaryFields.includes(field)
        ) return;
        appendEquipmentLogCardField(detailList, field, record);
    });
    details.append(summary, detailList);

    const actions = createEquipmentLogActionButtons(record);
    actions.classList.add('equipment-log-card-actions');
    card.append(heading, title, primaryFields, details, actions);
    container.appendChild(card);
}

const equipmentLogForm = document.getElementById('equipmentLogForm');
const realtimeImageFiles = new Map();
const equipmentLogImageMaxSize = 10 * 1024 * 1024;
const equipmentSenderEquipmentInput = equipmentLogForm.elements.namedItem('senderEquipment');
const equipmentRecipientEquipmentInput = equipmentLogForm.elements.namedItem('recipientEquipment');
const equipmentSenderConditionInput = equipmentLogForm.elements.namedItem('senderCondition');
const equipmentRecipientConditionInput = equipmentLogForm.elements.namedItem('recipientCondition');
const equipmentRecipientUnitInput = equipmentLogForm.elements.namedItem('recipientUnit');
const equipmentRecipientNameInput = equipmentLogForm.elements.namedItem('recipientName');

function createImageLink(value, imageClassName) {
    if (!isImageSource(value)) return null;
    try {
        const link = document.createElement('a');
        link.href = value;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        if (!isDirectImageSource(value)) {
            link.className = 'equipment-log-image-url';
            link.textContent = value;
            return link;
        }
        link.dataset.imageViewer = 'true';
        const image = document.createElement('img');
        image.className = imageClassName;
        image.alt = 'Hình ảnh thiết bị';
        image.loading = 'lazy';
        image.src = value;
        link.appendChild(image);
        return link;
    } catch (error) {
        return null;
    }
}

function isImageSource(value) {
    if (typeof value !== 'string' || !value) return false;
    if (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(value)) return true;
    try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (error) {
        return false;
    }
}

function isDirectImageSource(value) {
    if (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(value)) return true;
    try {
        const url = new URL(value);
        if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
        return url.hostname === 'i.ibb.co' ||
            /\.(?:avif|bmp|gif|jpe?g|png|svg|webp)$/i.test(url.pathname);
    } catch (error) {
        return false;
    }
}

const equipmentLogImageViewer = document.getElementById('equipmentLogImageViewer');
const equipmentLogImageViewerImage = document.getElementById('equipmentLogImageViewerImage');
const equipmentLogImageViewerClose = equipmentLogImageViewer.querySelector('.equipment-log-image-viewer-close');
let equipmentLogImageViewerTrigger = null;

function closeEquipmentLogImageViewer() {
    equipmentLogImageViewer.classList.remove('show');
    equipmentLogImageViewer.setAttribute('aria-hidden', 'true');
    equipmentLogImageViewerImage.removeAttribute('src');
    if (equipmentLogImageViewerTrigger?.isConnected) equipmentLogImageViewerTrigger.focus();
    equipmentLogImageViewerTrigger = null;
}

function openEquipmentLogImageViewerFromEvent(event) {
    const imageLink = event.target.closest('a[data-image-viewer]');
    if (!imageLink) return;
    event.preventDefault();
    equipmentLogImageViewerTrigger = imageLink;
    equipmentLogImageViewerImage.src = imageLink.href;
    equipmentLogImageViewer.classList.add('show');
    equipmentLogImageViewer.setAttribute('aria-hidden', 'false');
    equipmentLogImageViewerClose.focus();
}

document.getElementById('equipmentLogTableWrap')?.addEventListener('click', openEquipmentLogImageViewerFromEvent);
document.getElementById('equipmentProposalTableWrap')?.addEventListener('click', openEquipmentLogImageViewerFromEvent);
equipmentLogImageViewerClose.addEventListener('click', closeEquipmentLogImageViewer);
equipmentLogImageViewer.addEventListener('click', event => {
    if (event.target === equipmentLogImageViewer) closeEquipmentLogImageViewer();
});

function setImagePreview(field, value) {
    const container = document.querySelector(`[data-image-field="${field}"]`);
    const preview = container?.querySelector('.realtime-image-preview');
    if (!container || !preview) return;
    const clearButton = container.querySelector('.realtime-image-clear');
    let linkPreview = container.querySelector('.realtime-image-link-preview');
    if (!linkPreview) {
        linkPreview = document.createElement('a');
        linkPreview.className = 'realtime-image-link-preview';
        linkPreview.target = '_blank';
        linkPreview.rel = 'noopener noreferrer';
        preview.before(linkPreview);
    }
    if (container.dataset.previewObjectUrl) {
        URL.revokeObjectURL(container.dataset.previewObjectUrl);
        delete container.dataset.previewObjectUrl;
    }
    if (!value) {
        if (clearButton) clearButton.hidden = true;
        linkPreview.hidden = true;
        linkPreview.removeAttribute('href');
        linkPreview.textContent = '';
        preview.removeAttribute('src');
        preview.hidden = true;
        return;
    }
    const objectUrl = value instanceof File ? URL.createObjectURL(value) : '';
    const src = objectUrl || value;
    if (!objectUrl && !isImageSource(src)) {
        if (clearButton) clearButton.hidden = false;
        linkPreview.hidden = true;
        linkPreview.removeAttribute('href');
        linkPreview.textContent = '';
        preview.removeAttribute('src');
        preview.hidden = true;
        return;
    }
    if (!objectUrl && !isDirectImageSource(src)) {
        if (clearButton) clearButton.hidden = false;
        linkPreview.href = src;
        linkPreview.textContent = src;
        linkPreview.hidden = false;
        preview.removeAttribute('src');
        preview.hidden = true;
        return;
    }
    if (objectUrl) {
        container.dataset.previewObjectUrl = objectUrl;
    }
    if (clearButton) clearButton.hidden = false;
    linkPreview.hidden = true;
    preview.src = src;
    preview.hidden = false;
}

function copySenderImageToRecipient() {
    if (equipmentRecipientImageCustomized) return;
    const senderUrlInput = equipmentLogForm.elements.namedItem('senderImage');
    const recipientUrlInput = equipmentLogForm.elements.namedItem('recipientImage');
    const senderFile = realtimeImageFiles.get('senderImage');
    if (senderFile) {
        realtimeImageFiles.set('recipientImage', senderFile);
        recipientUrlInput.value = '';
        setImagePreview('recipientImage', senderFile);
        return;
    }
    realtimeImageFiles.delete('recipientImage');
    recipientUrlInput.value = senderUrlInput.value.trim();
    setImagePreview('recipientImage', recipientUrlInput.value);
}

async function compressImageForRealtimeDatabase(file) {
    const bitmap = await createImageBitmap(file);
    try {
        let width = bitmap.width;
        let height = bitmap.height;
        const largestSide = Math.max(width, height);
        if (largestSide > 1280) {
            const scale = 1280 / largestSide;
            width = Math.round(width * scale);
            height = Math.round(height * scale);
        }

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');
        let quality = 0.82;
        let blob;
        while (true) {
            canvas.width = width;
            canvas.height = height;
            context.drawImage(bitmap, 0, 0, width, height);
            blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
            if (!blob) throw new Error('Không thể nén ảnh.');
            if (blob.size <= 700 * 1024) break;
            if (quality > 0.55) {
                quality -= 0.1;
            } else if (Math.max(width, height) > 640) {
                width = Math.max(1, Math.round(width * 0.8));
                height = Math.max(1, Math.round(height * 0.8));
                quality = 0.75;
            } else {
                throw new Error('Ảnh quá phức tạp để nén lưu vào Realtime Database.');
            }
        }
        return await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                if (typeof reader.result === 'string') resolve(reader.result);
                else reject(new Error('Không thể đọc ảnh đã nén.'));
            };
            reader.onerror = () => reject(reader.error || new Error('Không thể đọc ảnh đã nén.'));
            reader.readAsDataURL(blob);
        });
    } finally {
        bitmap.close();
    }
}

async function selectRealtimeImage(field, file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
        await showCustomAlert('Vui lòng chọn tệp hình ảnh.');
        return;
    }
    if (file.size > equipmentLogImageMaxSize) {
        await showCustomAlert('Ảnh không được vượt quá 10 MB.');
        return;
    }
    if (field === 'recipientImage') equipmentRecipientImageCustomized = true;
    const urlInput = document.querySelector(`[data-image-field="${field}"] .realtime-image-url`);
    if (urlInput) urlInput.value = '';
    realtimeImageFiles.set(field, file);
    setImagePreview(field, file);
    if (field === 'senderImage') copySenderImageToRecipient();
}

document.querySelectorAll('.realtime-image-field').forEach(container => {
    const field = container.dataset.imageField;
    const fileInput = container.querySelector('.realtime-image-file');
    const urlInput = container.querySelector('.realtime-image-url');
    const clearButton = container.querySelector('.realtime-image-clear');
    container.addEventListener('click', event => {
        if (event.target !== fileInput && event.target !== urlInput) container.focus();
    });
    fileInput.addEventListener('change', () => {
        void selectRealtimeImage(field, fileInput.files[0]).catch(error => {
            console.error('Không thể chọn hình ảnh nhật ký thiết bị:', error);
            void showCustomAlert(`Không thể chọn ảnh: ${error?.message || String(error)}`);
        });
    });
    if (urlInput) {
        urlInput.addEventListener('input', () => {
            realtimeImageFiles.delete(field);
            fileInput.value = '';
            setImagePreview(field, urlInput.value.trim());
            if (field === 'recipientImage') {
                const senderUrl = equipmentLogForm.elements.namedItem('senderImage').value.trim();
                equipmentRecipientImageCustomized =
                    Boolean(realtimeImageFiles.get('senderImage')) || urlInput.value.trim() !== senderUrl;
            } else if (field === 'senderImage') {
                copySenderImageToRecipient();
            }
        });
    }
    clearButton?.addEventListener('click', event => {
        event.stopPropagation();
        realtimeImageFiles.delete(field);
        fileInput.value = '';
        if (urlInput) urlInput.value = '';
        setImagePreview(field, '');
        if (field === 'recipientImage') {
            equipmentRecipientImageCustomized = Boolean(
                realtimeImageFiles.get('senderImage') ||
                equipmentLogForm.elements.namedItem('senderImage').value.trim()
            );
        } else if (field === 'senderImage') {
            copySenderImageToRecipient();
        }
    });
    container.addEventListener('paste', event => {
        const imageItem = Array.from(event.clipboardData?.items || [])
            .find(item => item.type.startsWith('image/'));
        const file = imageItem?.getAsFile();
        if (!file) return;
        event.preventDefault();
        void selectRealtimeImage(field, file).catch(error => {
            console.error('Không thể dán hình ảnh nhật ký thiết bị:', error);
            void showCustomAlert(`Không thể dán ảnh: ${error?.message || String(error)}`);
        });
    });
});

equipmentSenderEquipmentInput.addEventListener('input', () => {
    if (!equipmentRecipientEquipmentCustomized) {
        equipmentRecipientEquipmentInput.value = equipmentSenderEquipmentInput.value;
    }
});
equipmentRecipientEquipmentInput.addEventListener('input', () => {
    equipmentRecipientEquipmentCustomized =
        equipmentRecipientEquipmentInput.value !== equipmentSenderEquipmentInput.value;
});
equipmentSenderConditionInput.addEventListener('input', () => {
    if (!equipmentRecipientConditionCustomized) {
        equipmentRecipientConditionInput.value = equipmentSenderConditionInput.value;
    }
});
equipmentRecipientConditionInput.addEventListener('input', () => {
    equipmentRecipientConditionCustomized =
        equipmentRecipientConditionInput.value !== equipmentSenderConditionInput.value;
});
equipmentRecipientUnitInput.addEventListener('input', () => {
    if (equipmentRecipientUnitInput.value === selectedEquipmentRecipientUnit) return;
    selectedEquipmentRecipientUnit = '';
    equipmentRecipientNameInput.value = '';
    equipmentRecipientNameInput.disabled = true;
    equipmentRecipientNameInput.placeholder = 'Chọn đơn vị nhận trước';
});
document.querySelectorAll('#equipmentLogForm select[name$="Status"]').forEach(select => {
    syncEquipmentLogStatusSelect(select);
    select.addEventListener('change', () => syncEquipmentLogStatusSelect(select));
});

function openEquipmentLogEditor(record = null, isDuplicate = false) {
    if (!isAdmin()) return;
    const form = document.getElementById('equipmentLogForm');
    const editorModal = document.getElementById('equipmentLogEditorModal');
    const parentModal = document.getElementById('equipmentLogModal');
    if (!form || !editorModal || !parentModal) {
        console.error('Không tìm thấy giao diện chỉnh sửa nhật ký thiết bị.');
        return;
    }

    form.reset();
    realtimeImageFiles.clear();
    form.elements.namedItem('id').value = isDuplicate ? '' : (record?.id || '');
    form.elements.namedItem('date').value = record?.date || getTodayString();
    const senderImage = record?.senderImage || '';
    equipmentRecipientImageCustomized = Boolean(
        record?.recipientImageOverride === true ||
        (record?.recipientImage && record.recipientImage !== senderImage)
    );
    const recipientImage = equipmentRecipientImageCustomized
        ? record?.recipientImage || ''
        : senderImage;
    equipmentLogFields.slice(1).forEach(field => {
        form.elements.namedItem(field).value = field === 'recipientImage'
            ? recipientImage
            : (record?.[field] || '');
    });
    setImagePreview('senderImage', senderImage);
    setImagePreview('recipientImage', recipientImage);
    form.elements.namedItem('senderUnit').value = record?.senderUnit || 'Bộ phận IT';
    equipmentRecipientEquipmentCustomized = Boolean(
        record?.recipientEquipment && record.recipientEquipment !== record.senderEquipment
    );
    if (!record?.recipientEquipment) {
        equipmentRecipientEquipmentInput.value = record?.senderEquipment || '';
    }
    equipmentRecipientConditionCustomized = Boolean(
        record?.recipientCondition && record.recipientCondition !== record.senderCondition
    );
    if (!record?.recipientCondition) {
        equipmentRecipientConditionInput.value = record?.senderCondition || '';
    }
    selectedEquipmentRecipientUnit = record?.recipientUnit || '';
    equipmentRecipientNameInput.disabled = !selectedEquipmentRecipientUnit;
    equipmentRecipientNameInput.placeholder = selectedEquipmentRecipientUnit
        ? 'Chọn người nhận'
        : 'Chọn đơn vị nhận trước';
    document.querySelectorAll('#equipmentLogForm select[name$="Status"]').forEach(syncEquipmentLogStatusSelect);
    document.getElementById('equipmentLogEditorTitle').textContent = isDuplicate
        ? 'Chỉnh sửa bản sao nhật ký thiết bị'
        : record
            ? 'Sửa nhật ký thiết bị'
            : 'Thêm nhật ký thiết bị';
    closeMenuDetailModal(parentModal, false);
    editorModal.classList.add('show');
    editorModal.setAttribute('aria-hidden', 'false');
    syncEquipmentLogScrollLock();
    form.elements.namedItem('date').focus();
}

function returnToEquipmentLog() {
    const editorModal = document.getElementById('equipmentLogEditorModal');
    const parentModal = document.getElementById('equipmentLogModal');
    closeMenuDetailModal(editorModal, false);
    parentModal.classList.add('show');
    parentModal.setAttribute('aria-hidden', 'false');
    syncEquipmentLogScrollLock();
    document.getElementById('equipmentLogAddBtn')?.focus();
}

function appendEquipmentLogCell(row, field, record) {
    const cell = document.createElement('td');
    const value = String(
        field === 'senderImage' || field === 'recipientImage'
            ? getEquipmentLogImageValue(record, field)
            : record[field] || ''
    );
    if (!value) {
        cell.textContent = '—';
        row.appendChild(cell);
        return;
    }

    if (field === 'senderImage' || field === 'recipientImage') {
        const imageLink = createImageLink(value, 'equipment-log-table-image');
        if (imageLink) cell.appendChild(imageLink);
        else cell.textContent = value;
    } else if (field === 'date' || field === 'returnDate') {
        cell.textContent = formatDisplayDate(value);
    } else if (field === 'senderStatus' || field === 'recipientStatus') {
        const status = document.createElement('span');
        status.className = 'equipment-log-status';
        const statusStyle = equipmentLogStatusStyles[value];
        if (statusStyle) status.classList.add(statusStyle.className);
        status.textContent = value;
        cell.appendChild(status);
    } else {
        cell.textContent = value;
    }
    row.appendChild(cell);
}

function renderEquipmentLogPage() {
    const rows = document.getElementById('equipmentLogRows');
    const cards = document.getElementById('equipmentLogCards');
    const count = document.getElementById('equipmentLogCount');
    const pageInfo = document.getElementById('equipmentLogPageInfo');
    const previousButton = document.getElementById('equipmentLogPrevPageBtn');
    const nextButton = document.getElementById('equipmentLogNextPageBtn');
    if (!rows || !count) return;

    const pageCount = Math.max(1, Math.ceil(equipmentLogRecords.length / equipmentLogPageSize));
    equipmentLogPage = Math.min(Math.max(1, equipmentLogPage), pageCount);
    count.textContent = `${equipmentLogRecords.length} nhật ký`;
    if (pageInfo) pageInfo.textContent = `Trang ${equipmentLogPage} / ${pageCount}`;
    if (previousButton) previousButton.disabled = equipmentLogPage <= 1;
    if (nextButton) nextButton.disabled = equipmentLogPage >= pageCount;
    rows.replaceChildren();
    cards?.replaceChildren();

    if (!equipmentLogRecords.length) {
        const emptyRow = document.createElement('tr');
        const emptyCell = document.createElement('td');
        emptyCell.colSpan = equipmentLogFields.length + 1;
        emptyCell.className = 'equipment-log-empty';
        emptyCell.textContent = 'Chưa có nhật ký thiết bị.';
        emptyRow.appendChild(emptyCell);
        rows.appendChild(emptyRow);
        if (cards) {
            const emptyMessage = document.createElement('p');
            emptyMessage.className = 'equipment-log-card-empty';
            emptyMessage.textContent = 'Chưa có nhật ký thiết bị.';
            cards.appendChild(emptyMessage);
        }
        return;
    }

    const pageStart = (equipmentLogPage - 1) * equipmentLogPageSize;
    equipmentLogRecords.slice(pageStart, pageStart + equipmentLogPageSize).forEach(record => {
        const row = document.createElement('tr');
        equipmentLogFields.forEach(field => appendEquipmentLogCell(row, field, record));
        const actionsCell = document.createElement('td');
        actionsCell.appendChild(createEquipmentLogActionButtons(record));
        row.appendChild(actionsCell);
        rows.appendChild(row);
        if (cards) appendEquipmentLogCard(cards, record);
    });
}

async function loadEquipmentLog() {
    const rows = document.getElementById('equipmentLogRows');
    const count = document.getElementById('equipmentLogCount');
    if (!rows || !count || !isAdmin()) return;
    const previousButton = document.getElementById('equipmentLogPrevPageBtn');
    const nextButton = document.getElementById('equipmentLogNextPageBtn');
    rows.replaceChildren();
    document.getElementById('equipmentLogCards')?.replaceChildren();
    count.textContent = 'Đang tải nhật ký...';
    if (previousButton) previousButton.disabled = true;
    if (nextButton) nextButton.disabled = true;
    try {
        const snapshot = await get(ref(db, 'equipmentTransferLogs'));
        const records = [];
        if (snapshot.exists()) {
            snapshot.forEach(child => {
                const value = child.val();
                if (value && typeof value === 'object') records.push({ id: child.key, ...value });
            });
        }
        records.sort((first, second) =>
            String(second.date || '').localeCompare(String(first.date || '')) ||
            String(first.id).localeCompare(String(second.id))
        );
        equipmentLogRecords = records;
        renderEquipmentLogPage();
    } catch (error) {
        console.error('Không thể tải nhật ký thiết bị:', error);
        count.textContent = 'Không thể tải nhật ký thiết bị.';
        if (previousButton) previousButton.disabled = true;
        if (nextButton) nextButton.disabled = true;
        const errorRow = document.createElement('tr');
        const errorCell = document.createElement('td');
        errorCell.colSpan = equipmentLogFields.length + 1;
        errorCell.className = 'equipment-log-empty';
        errorCell.textContent = 'Tải nhật ký thất bại. Vui lòng đóng và mở lại mục này.';
        errorRow.appendChild(errorCell);
        rows.appendChild(errorRow);
        const cards = document.getElementById('equipmentLogCards');
        if (cards) {
            const errorMessage = document.createElement('p');
            errorMessage.className = 'equipment-log-card-empty';
            errorMessage.textContent = 'Tải nhật ký thất bại. Vui lòng đóng và mở lại mục này.';
            cards.appendChild(errorMessage);
        }
        await showCustomAlert(`Không thể tải nhật ký thiết bị: ${error?.message || String(error)}`);
    }
}

document.getElementById('equipmentLogPrevPageBtn')?.addEventListener('click', () => {
    if (equipmentLogPage <= 1) return;
    equipmentLogPage -= 1;
    renderEquipmentLogPage();
});
document.getElementById('equipmentLogNextPageBtn')?.addEventListener('click', () => {
    const pageCount = Math.ceil(equipmentLogRecords.length / equipmentLogPageSize);
    if (equipmentLogPage >= pageCount) return;
    equipmentLogPage += 1;
    renderEquipmentLogPage();
});

const equipmentLogImportButton = document.getElementById('equipmentLogImportBtn');
const equipmentLogImportFile = document.getElementById('equipmentLogImportFile');
equipmentLogImportButton?.addEventListener('click', async () => {
    if (!isAdmin()) {
        await showCustomAlert('Bạn không có quyền nhập nhật ký thiết bị.');
        return;
    }
    equipmentLogImportFile?.click();
});
equipmentLogImportFile?.addEventListener('change', async () => {
    const file = equipmentLogImportFile.files?.[0];
    if (!file) return;
    if (!isAdmin()) {
        equipmentLogImportFile.value = '';
        await showCustomAlert('Bạn không có quyền nhập nhật ký thiết bị.');
        return;
    }

    equipmentLogImportButton.disabled = true;
    equipmentLogImportButton.textContent = 'Đang đọc Excel...';
    try {
        if (!/\.(xlsx|xls)$/i.test(file.name)) {
            throw new Error('Vui lòng chọn file Excel .xlsx hoặc .xls.');
        }
        if (file.size > 10 * 1024 * 1024) {
            throw new Error('File Excel không được vượt quá 10 MB.');
        }
        if (typeof XLSX === 'undefined') {
            throw new Error('Không tải được thư viện đọc Excel. Vui lòng tải lại trang.');
        }
        const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
        const parsed = parseEquipmentLogExcel(workbook);
        if (parsed.invalidRows.length) {
            const details = parsed.invalidRows.slice(0, 12).join('<br>');
            const remaining = parsed.invalidRows.length - 12;
            throw new Error(
                `Có ${parsed.invalidRows.length} lỗi dữ liệu nên chưa nhập dòng nào:<br>${details}` +
                (remaining > 0 ? `<br>... và ${remaining} lỗi khác.` : '')
            );
        }
        const existingSnapshot = await get(ref(db, 'equipmentTransferLogs'));
        const existingRecords = [];
        if (existingSnapshot.exists()) {
            existingSnapshot.forEach(child => {
                const record = child.val();
                if (record && typeof record === 'object') existingRecords.push(record);
            });
        }
        const importResult = filterDuplicateEquipmentLogRecords(parsed.records, existingRecords);
        if (!importResult.records.length) {
            await showCustomAlert(`Không có nhật ký mới để nhập. Đã bỏ qua ${importResult.skippedDuplicates} dòng trùng.`);
            return;
        }
        const sample = importResult.records.slice(0, 3).map((record, index) =>
            `${index + 1}. ${record.date ? formatDisplayDate(record.date) : '?'} — ` +
            `${record.senderUnit} — ${record.senderName} — ${record.senderEquipment}`
        ).map(escapeEquipmentProposalImportHtml).join('<br>');
        const confirmed = await showCustomConfirm(
            `File: ${escapeEquipmentProposalImportHtml(file.name)}<br>` +
            `Sheet: ${escapeEquipmentProposalImportHtml(parsed.sheetName)}<br>` +
            `Sẽ thêm ${importResult.records.length} nhật ký mới và bỏ qua ${importResult.skippedDuplicates} dòng trùng. ` +
            `Dữ liệu hiện có sẽ được giữ nguyên.<br><br>` +
            `<strong>Xem trước:</strong><br>${sample}<br><br>Bạn muốn tiếp tục nhập?`
        );
        if (!confirmed) return;

        equipmentLogImportButton.textContent = 'Đang lưu dữ liệu...';
        const now = Date.now();
        const updates = {};
        importResult.records.forEach(record => {
            const recordId = push(ref(db, 'equipmentTransferLogs')).key;
            if (!recordId) throw new Error('Không thể tạo mã nhật ký thiết bị.');
            updates[`equipmentTransferLogs/${recordId}`] = {
                ...record,
                createdAt: now,
                updatedAt: now
            };
        });
        await update(ref(db), updates);
        await loadEquipmentLog();
        await showCustomAlert(
            `Đã nhập ${importResult.records.length} nhật ký mới; bỏ qua ${importResult.skippedDuplicates} dòng trùng.`
        );
    } catch (error) {
        console.error('Lỗi nhập Excel nhật ký thiết bị:', error);
        await showCustomAlert(`Không thể nhập file Excel: ${error?.message || String(error)}`);
    } finally {
        equipmentLogImportFile.value = '';
        equipmentLogImportButton.disabled = false;
        equipmentLogImportButton.textContent = '📥 Nhập Excel';
    }
});

document.getElementById('equipmentLogExportBtn')?.addEventListener('click', async event => {
    await exportEquipmentWorkbook(
        event.currentTarget,
        equipmentLogRecords,
        createEquipmentLogExportWorkbook,
        'nhat_ky_thiet_bi',
        'nhật ký thiết bị'
    );
});
document.getElementById('equipmentLogDeleteAllBtn')?.addEventListener('click', async event => {
    await deleteAllEquipmentRecords(
        'equipmentTransferLogs',
        'nhật ký thiết bị',
        event.currentTarget,
        loadEquipmentLog
    );
});

document.getElementById('equipmentLogAddBtn')?.addEventListener('click', () => openEquipmentLogEditor());
document.getElementById('equipmentLogCancelBtn')?.addEventListener('click', returnToEquipmentLog);
document.getElementById('equipmentLogTableWrap')?.addEventListener('click', async event => {
    const button = event.target.closest('button[data-equipment-log-action]');
    if (!button || !isAdmin()) return;
    const recordId = button.dataset.equipmentLogId;
    if (button.dataset.equipmentLogAction === 'edit') {
        try {
            const snapshot = await get(ref(db, `equipmentTransferLogs/${recordId}`));
            if (!snapshot.exists()) {
                await showCustomAlert('Nhật ký này không còn tồn tại. Vui lòng tải lại danh sách.');
                await loadEquipmentLog();
                return;
            }
            openEquipmentLogEditor({ id: recordId, ...snapshot.val() });
        } catch (error) {
            console.error('Không thể tải nhật ký cần chỉnh sửa:', error);
            await showCustomAlert(`Không thể mở nhật ký: ${error?.message || String(error)}`);
            await loadEquipmentLog();
        }
        return;
    }
    if (button.dataset.equipmentLogAction === 'duplicate') {
        try {
            const snapshot = await get(ref(db, `equipmentTransferLogs/${recordId}`));
            if (!snapshot.exists()) {
                await showCustomAlert('Nhật ký này không còn tồn tại. Vui lòng tải lại danh sách.');
                await loadEquipmentLog();
                return;
            }
            openEquipmentLogEditor({ ...snapshot.val(), id: recordId }, true);
        } catch (error) {
            console.error('Không thể tải nhật ký cần nhân bản:', error);
            await showCustomAlert(`Không thể nhân bản nhật ký: ${error?.message || String(error)}`);
            await loadEquipmentLog();
        }
        return;
    }
    const confirmed = await showCustomConfirm('Bạn có chắc muốn xóa nhật ký thiết bị này?');
    if (!confirmed) return;
    try {
        await remove(ref(db, `equipmentTransferLogs/${recordId}`));
        await loadEquipmentLog();
    } catch (error) {
        console.error('Không thể xóa nhật ký thiết bị:', error);
        await showCustomAlert(`Không thể xóa nhật ký: ${error?.message || String(error)}`);
    }
});

document.getElementById('equipmentLogForm')?.addEventListener('submit', async event => {
    event.preventDefault();
    if (!isAdmin()) {
        await showCustomAlert('Bạn không có quyền cập nhật nhật ký thiết bị.');
        return;
    }
    const form = event.currentTarget;
    const id = form.elements.namedItem('id').value;
    const record = {};
    equipmentLogFields.forEach(field => {
        record[field] = String(form.elements.namedItem(field).value || '').trim();
    });
    record.recipientImageOverride = equipmentRecipientImageCustomized;
    for (const field of ['senderImage', 'recipientImage']) {
        if (record[field] && !isImageSource(record[field])) {
            await showCustomAlert(`Liên kết “${equipmentLogFieldLabels[field]}” phải bắt đầu bằng http:// hoặc https://.`);
            form.elements.namedItem(field).focus();
            return;
        }
    }
    if (!isValidYmd(record.date) || (record.returnDate && !isValidYmd(record.returnDate))) {
        await showCustomAlert('Vui lòng nhập ngày hợp lệ.');
        return;
    }
    const saveButton = document.getElementById('equipmentLogSaveBtn');
    const saveButtonText = saveButton.textContent;
    saveButton.disabled = true;
    saveButton.textContent = 'Đang tải ảnh và lưu...';
    try {
        const recordId = id || push(ref(db, 'equipmentTransferLogs')).key;
        if (!recordId) throw new Error('Không thể tạo mã nhật ký thiết bị.');
        for (const field of ['senderImage', 'recipientImage']) {
            const file = realtimeImageFiles.get(field);
            if (!file) continue;
            record[field] = await compressImageForRealtimeDatabase(file);
        }
        const now = Date.now();
        if (id) {
            await update(ref(db, `equipmentTransferLogs/${recordId}`), {
                ...record,
                updatedAt: now
            });
        } else {
            await set(ref(db, `equipmentTransferLogs/${recordId}`), {
                ...record,
                createdAt: now,
                updatedAt: now
            });
        }
        returnToEquipmentLog();
        await loadEquipmentLog();
    } catch (error) {
        console.error('Không thể lưu nhật ký thiết bị:', error);
        const errorDetails = [error?.code, error?.message || String(error)].filter(Boolean).join(' - ');
        await showCustomAlert(`Không thể lưu nhật ký: ${errorDetails}`);
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = saveButtonText;
    }
});

const equipmentProposalFields = [
    'unit',
    'requestDate',
    'proposer',
    'itemName',
    'reason',
    'illustrationImage',
    'recipient',
    'timeReceived',
    'approver',
    'approvalTime',
    'approvalImage',
    'resendToPns',
    'resendTime',
    'resendImage',
    'equipmentReceivedTime',
    'equipmentImage',
    'status',
    'note'
];
const equipmentProposalImageFields = [
    'illustrationImage',
    'approvalImage',
    'resendImage',
    'equipmentImage'
];
const equipmentProposalDateFields = [
    'requestDate',
    'timeReceived',
    'approvalTime',
    'resendTime',
    'equipmentReceivedTime'
];
const equipmentProposalFieldLabels = {
    unit: 'Đơn vị',
    requestDate: 'Ngày gửi',
    proposer: 'Người gửi / người đề xuất',
    itemName: 'Tên CCDC đề xuất',
    reason: 'Lí do đề xuất',
    illustrationImage: 'Hình ảnh minh họa',
    recipient: 'Người nhận phiếu đề xuất',
    timeReceived: 'Thời gian nhận',
    approver: 'Người duyệt đề xuất (bộ phận IT)',
    approvalTime: 'Thời gian duyệt (bộ phận IT)',
    approvalImage: 'Hình ảnh duyệt (bộ phận IT)',
    resendToPns: 'Gửi lại PNS',
    resendTime: 'Thời gian gửi lại PNS',
    resendImage: 'Hình ảnh gửi lại PNS',
    equipmentReceivedTime: 'Thời gian nhận CCDC',
    equipmentImage: 'Hình ảnh CCDC',
    status: 'Trạng thái',
    note: 'Ghi chú'
};
const equipmentProposalStatusClasses = {
    'CHƯA GỬI': 'is-unprocessed',
    'ĐANG GỬI': 'is-processing',
    'ĐÃ GỬI': 'is-sent',
    'CHỜ MUA CCDC / SỬA CHỮA': 'is-waiting-purchase',
    'ĐÃ NHẬN CCDC': 'is-received',
    'ĐÃ CHUYỂN CHO CH/PB': 'is-sent',
    'ĐÃ HỦY ĐỀ XUẤT': 'is-delayed'
};
const equipmentProposalImportFallbackColumns = {
    unit: 1,
    requestDate: 2,
    proposer: 3,
    itemName: 4,
    reason: 5,
    illustrationImage: 6,
    recipient: 7,
    timeReceived: 8,
    approver: 9,
    approvalTime: 10,
    approvalImage: 11,
    resendToPns: 12,
    resendTime: 13,
    resendImage: 14,
    equipmentReceivedTime: 15,
    equipmentImage: 16,
    status: 17,
    note: 18
};
const equipmentProposalImportHeaderAliases = {
    unit: ['DON VI'],
    requestDate: ['NGAY GUI'],
    proposer: ['NGUOI GUI NGUOI DE XUAT'],
    itemName: ['TEN CCDC DE XUAT'],
    reason: ['LI DO DE XUAT', 'LY DO DE XUAT'],
    illustrationImage: ['HINH ANH MINH HOA'],
    recipient: ['NGUOI NHAN PHIEU DE XUAT'],
    timeReceived: ['THOI GIAN NHAN', 'THOI GIAN NHAN PHIEU DE XUAT'],
    approver: ['NGUOI DUYET DE XUAT BO PHAN IT'],
    approvalTime: ['THOI GIAN DUYET BO PHAN IT'],
    approvalImage: ['HINH ANH DUYET BO PHAN IT'],
    resendToPns: ['GUI LAI PNS'],
    resendTime: ['THOI GIAN GUI LAI PNS'],
    resendImage: ['HINH ANH GUI LAI PNS'],
    equipmentReceivedTime: ['THOI GIAN NHAN CCDC'],
    equipmentImage: ['HINH ANH CCDC'],
    status: ['TRANG THAI'],
    note: ['GHI CHU']
};
const equipmentProposalImportDefaults = {
    approver: 'NGUYỄN TIẾN HẢI - VP Công ty - Phó phòng Kinh doanh & Marketing - Phụ trách CNTT'
};

function normalizeEquipmentProposalImportHeader(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'D')
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, ' ')
        .trim();
}

function equipmentProposalExcelCellValue(cell, imageField = false) {
    if (!cell) return '';
    if (imageField) {
        const hyperlinkTarget = equipmentExcelHyperlinkTarget(cell);
        if (hyperlinkTarget) return hyperlinkTarget;
    }
    const value = cell.v;
    if (value === undefined || value === null) return '';
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
    }
    if (typeof value === 'object' && Array.isArray(value.richText)) {
        return value.richText.map(part => part.text || '').join('').trim();
    }
    return String(value).trim();
}

function equipmentExcelHyperlinkTarget(cell) {
    if (typeof cell.l?.Target === 'string' && cell.l.Target.trim()) {
        return cell.l.Target.trim();
    }
    const formula = typeof cell.f === 'string' ? cell.f : '';
    const match = formula.match(/(?:^|[^A-Z0-9_])HYPERLINK\(\s*"((?:[^"]|"")*)"/i);
    return match ? match[1].replace(/""/g, '"').trim() : '';
}

function normalizeEquipmentProposalExcelDate(cell) {
    const value = cell?.v;
    if (value === undefined || value === null || value === '') return '';
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        const date = `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
        return isValidYmd(date) ? date : null;
    }
    if (typeof value === 'number') {
        const dateParts = XLSX.SSF.parse_date_code(value);
        if (!dateParts) return null;
        const date = `${dateParts.y}-${pad(dateParts.m)}-${pad(dateParts.d)}`;
        return isValidYmd(date) ? date : null;
    }
    const text = String(value).trim();
    if (text === '?') return '?';
    const isoDate = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (isoDate) {
        const date = `${isoDate[1]}-${pad(Number(isoDate[2]))}-${pad(Number(isoDate[3]))}`;
        return isValidYmd(date) ? date : null;
    }
    const dayFirstDate = text.match(/^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})/);
    if (dayFirstDate) {
        const date = `${dayFirstDate[3]}-${pad(Number(dayFirstDate[2]))}-${pad(Number(dayFirstDate[1]))}`;
        return isValidYmd(date) ? date : null;
    }
    return null;
}

function parseEquipmentProposalExcel(workbook) {
    const sheetName = workbook.SheetNames.find(name =>
        normalizeEquipmentProposalImportHeader(name) === 'PHIEU DE XUAT CCDC'
    );
    if (!sheetName) {
        throw new Error('Không tìm thấy sheet “PHIẾU ĐỀ XUẤT CCDC” trong file Excel.');
    }
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) throw new Error('Không thể đọc sheet phiếu đề xuất CCDC.');
    const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '', raw: true });
    const headerRowIndex = rows.findIndex(row => {
        const headers = row.map(normalizeEquipmentProposalImportHeader);
        return headers.includes('DON VI') && headers.includes('NGAY GUI');
    });
    if (headerRowIndex < 0) {
        throw new Error('Không tìm thấy dòng tiêu đề ĐƠN VỊ và NGÀY GỬI trong sheet phiếu đề xuất.');
    }

    const headers = rows[headerRowIndex].map(normalizeEquipmentProposalImportHeader);
    const columns = { ...equipmentProposalImportFallbackColumns };
    Object.entries(equipmentProposalImportHeaderAliases).forEach(([field, aliases]) => {
        const headerIndex = headers.findIndex(header => aliases.includes(header));
        if (headerIndex >= 0) columns[field] = headerIndex;
    });

    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
    const records = [];
    let invalidDateCount = 0;
    let nonImageValueCount = 0;
    for (let rowIndex = Math.max(headerRowIndex + 1, 2); rowIndex <= range.e.r; rowIndex += 1) {
        const hasData = equipmentProposalFields.some(field => {
            const cell = worksheet[XLSX.utils.encode_cell({ r: rowIndex, c: columns[field] })];
            return Boolean(equipmentProposalExcelCellValue(cell, equipmentProposalImageFields.includes(field)));
        });
        if (!hasData) continue;

        const record = {};
        equipmentProposalFields.forEach(field => {
            const cell = worksheet[XLSX.utils.encode_cell({ r: rowIndex, c: columns[field] })];
            if (equipmentProposalDateFields.includes(field)) {
                const rawDate = equipmentProposalExcelCellValue(cell);
                record[field] = normalizeEquipmentProposalExcelDate(cell) || '';
                if (rawDate && !record[field]) invalidDateCount += 1;
                return;
            }
            const value = equipmentProposalExcelCellValue(
                cell,
                equipmentProposalImageFields.includes(field)
            );
            if (equipmentProposalImageFields.includes(field) && value && !isImageSource(value)) {
                nonImageValueCount += 1;
            }
            record[field] = value;
        });
        Object.entries(equipmentProposalImportDefaults).forEach(([field, defaultValue]) => {
            if (!record[field]) record[field] = defaultValue;
        });
        records.push(record);
    }
    if (!records.length) throw new Error('Sheet không có dòng dữ liệu phiếu đề xuất để nhập.');
    return { records, invalidDateCount, nonImageValueCount, sheetName };
}

const equipmentLogImportFallbackColumns = {
    date: 0,
    senderUnit: 1,
    senderName: 2,
    senderEquipment: 3,
    senderCondition: 4,
    senderImage: 5,
    senderStatus: 6,
    recipientUnit: 7,
    recipientName: 8,
    recipientEquipment: 9,
    recipientCondition: 10,
    recipientImage: 11,
    recipientStatus: 12,
    note: 13,
    returnTransfer: 14,
    returnDate: 15
};
const equipmentLogImportHeaderAliases = {
    date: ['NGAY', 'NGAY GUI'],
    senderUnit: ['DON VI GUI'],
    senderName: ['NGUOI GUI'],
    senderEquipment: ['THIET BI GUI'],
    senderCondition: ['TINH TRANG GUI'],
    senderImage: ['HINH ANH GUI'],
    senderStatus: ['TRANG THAI GUI'],
    recipientUnit: ['DON VI NHAN'],
    recipientName: ['NGUOI NHAN'],
    recipientEquipment: ['THIET BI NHAN'],
    recipientCondition: ['TINH TRANG NHAN'],
    recipientImage: ['HINH ANH NHAN'],
    recipientStatus: ['TRANG THAI NHAN', 'TRANG THAI'],
    note: ['LUU Y'],
    returnTransfer: ['CHUYEN TRA'],
    returnDate: ['NGAY TRA']
};
const equipmentLogImportImageFields = ['senderImage', 'recipientImage'];
const equipmentLogImportDateFields = ['date', 'returnDate'];

function normalizeEquipmentLogExcelDate(cell) {
    const value = cell?.v;
    if (typeof value !== 'string') return normalizeEquipmentProposalExcelDate(cell);
    const text = value.trim();
    const monthFirstDate = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (!monthFirstDate || Number(monthFirstDate[1]) > 12) {
        return normalizeEquipmentProposalExcelDate(cell);
    }
    const date = `${monthFirstDate[3]}-${pad(Number(monthFirstDate[1]))}-${pad(Number(monthFirstDate[2]))}`;
    return isValidYmd(date) ? date : null;
}

function equipmentLogExcelCellHasData(cell, imageField = false) {
    if (!cell) return false;
    if (typeof cell.v === 'number' && cell.v === 0) return false;
    if (cell.f && String(cell.v ?? '').trim() === '0') return false;
    return Boolean(equipmentProposalExcelCellValue(cell, imageField));
}

function parseEquipmentLogExcel(workbook) {
    const sheetName = workbook.SheetNames.find(name =>
        normalizeEquipmentProposalImportHeader(name) === 'NHAT KY THIET BI'
    );
    if (!sheetName) {
        throw new Error('Không tìm thấy sheet “NHẬT KÝ THIẾT BỊ” trong file Excel.');
    }
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) throw new Error('Không thể đọc sheet nhật ký thiết bị.');
    const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '', raw: true });
    const headerRowIndex = rows.findIndex(row => {
        const headers = row.map(normalizeEquipmentProposalImportHeader);
        return headers.includes('NGAY') &&
            headers.includes('DON VI GUI') &&
            headers.includes('NGUOI GUI');
    });
    if (headerRowIndex < 0) {
        throw new Error('Không tìm thấy dòng tiêu đề NGÀY, ĐƠN VỊ GỬI và NGƯỜI GỬI trong sheet.');
    }

    const headers = rows[headerRowIndex].map(normalizeEquipmentProposalImportHeader);
    const columns = { ...equipmentLogImportFallbackColumns };
    Object.entries(equipmentLogImportHeaderAliases).forEach(([field, aliases]) => {
        const headerIndex = headers.findIndex(header => aliases.includes(header));
        if (headerIndex >= 0) columns[field] = headerIndex;
    });

    const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
    const records = [];
    const invalidRows = [];
    for (let rowIndex = Math.max(headerRowIndex + 1, 2); rowIndex <= range.e.r; rowIndex += 1) {
        const hasData = equipmentLogFields.some(field => {
            const cell = worksheet[XLSX.utils.encode_cell({ r: rowIndex, c: columns[field] })];
            return equipmentLogExcelCellHasData(
                cell,
                equipmentLogImportImageFields.includes(field)
            );
        });
        if (!hasData) continue;

        const record = {};
        equipmentLogFields.forEach(field => {
            const cell = worksheet[XLSX.utils.encode_cell({ r: rowIndex, c: columns[field] })];
            if (equipmentLogImportDateFields.includes(field)) {
                const rawDate = equipmentProposalExcelCellValue(cell);
                record[field] = normalizeEquipmentLogExcelDate(cell) || '';
                if (field === 'date' && !isValidYmd(record.date)) {
                    invalidRows.push(`Dòng ${rowIndex + 1}: thiếu hoặc ngày không hợp lệ.`);
                } else if (rawDate && !record[field]) {
                    invalidRows.push(`Dòng ${rowIndex + 1}: ngày “${equipmentLogFieldLabels[field]}” không hợp lệ.`);
                }
                return;
            }
            record[field] = equipmentProposalExcelCellValue(
                cell,
                equipmentLogImportImageFields.includes(field)
            );
        });
        if (!record.recipientImage && record.senderImage) {
            record.recipientImage = record.senderImage;
        }
        records.push(record);
    }
    if (!records.length) throw new Error('Sheet không có dòng dữ liệu nhật ký thiết bị để nhập.');
    return { records, invalidRows, sheetName };
}

function getEquipmentLogDuplicateKey(record) {
    return JSON.stringify(equipmentLogFields.map(field => {
        const value = String(record[field] ?? '').trim();
        return equipmentLogImportImageFields.includes(field)
            ? value
            : normalizeEmployeeText(value).replace(/\s+/g, ' ');
    }));
}

function filterDuplicateEquipmentLogRecords(records, existingRecords) {
    const seen = new Set(existingRecords.map(getEquipmentLogDuplicateKey));
    const uniqueRecords = [];
    let skippedDuplicates = 0;
    records.forEach(record => {
        const key = getEquipmentLogDuplicateKey(record);
        if (seen.has(key)) {
            skippedDuplicates += 1;
            return;
        }
        seen.add(key);
        uniqueRecords.push(record);
    });
    return { records: uniqueRecords, skippedDuplicates };
}

function formatEquipmentExportValue(field, record, dateFields) {
    const value = String(record[field] ?? '');
    return dateFields.includes(field) && isValidYmd(value)
        ? formatDisplayDate(value)
        : value;
}

async function addEquipmentExportImage(workbook, worksheet, row, columnIndex, value, imageCache) {
    const text = String(value || '').trim();
    const cell = row.getCell(columnIndex + 1);
    if (!text) {
        cell.value = '';
        return 0;
    }
    if (/^https?:\/\//i.test(text)) {
        cell.value = { text: 'Mở ảnh', hyperlink: text };
        cell.font = { color: { argb: 'FF0563C1' }, underline: true };
        return 0;
    }
    if (!/^data:image\//i.test(text)) {
        cell.value = text;
        return 0;
    }

    const imageType = text.match(/^data:image\/(jpe?g|png|webp|gif);base64,/i);
    if (!imageType) {
        cell.value = 'Ảnh không hỗ trợ định dạng';
        return 1;
    }
    let image = imageCache.get(text);
    let imageWidth = 120;
    let imageHeight = 90;
    if (!image) {
        const response = await fetch(text);
        const bitmap = await createImageBitmap(await response.blob());
        try {
            const scale = Math.min(1, imageWidth / bitmap.width, imageHeight / bitmap.height);
            imageWidth = Math.max(1, Math.round(bitmap.width * scale));
            imageHeight = Math.max(1, Math.round(bitmap.height * scale));
            const canvas = document.createElement('canvas');
            canvas.width = imageWidth;
            canvas.height = imageHeight;
            const context = canvas.getContext('2d');
            if (!context) throw new Error('Không thể xử lý ảnh để xuất Excel.');
            context.drawImage(bitmap, 0, 0, imageWidth, imageHeight);
            image = {
                id: workbook.addImage({
                    base64: canvas.toDataURL('image/jpeg', 0.7),
                    extension: 'jpeg'
                }),
                width: imageWidth,
                height: imageHeight
            };
            imageCache.set(text, image);
        } finally {
            bitmap.close();
        }
    } else {
        imageWidth = image.width;
        imageHeight = image.height;
    }
    worksheet.addImage(image.id, {
        tl: { col: columnIndex, row: row.number - 1 },
        ext: { width: imageWidth, height: imageHeight },
        editAs: 'oneCell'
    });
    cell.value = 'Ảnh';
    row.height = Math.max(row.height || 15, imageHeight * 0.75);
    return 0;
}

function styleEquipmentExportWorksheet(worksheet, columnCount) {
    worksheet.views = [{ state: 'frozen', ySplit: 2 }];
    worksheet.autoFilter = {
        from: { row: 2, column: 1 },
        to: { row: Math.max(2, worksheet.rowCount), column: columnCount }
    };
    worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
        row.eachCell({ includeEmpty: true }, cell => {
            cell.alignment = {
                ...cell.alignment,
                vertical: rowNumber <= 2 ? 'middle' : 'top',
                horizontal: rowNumber <= 2 ? 'center' : 'left',
                wrapText: true
            };
            if (rowNumber <= 2) {
                cell.font = { ...cell.font, bold: true, color: { argb: 'FF173B60' } };
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: rowNumber === 1 ? 'FFB6D7A8' : 'FFE8F1E5' }
                };
            }
        });
    });
    worksheet.getRow(1).height = 26;
    worksheet.getRow(2).height = 42;
}

async function addEquipmentExportRows(workbook, worksheet, records, fields, options = {}) {
    const {
        dateFields = [],
        imageFields = [],
        sequence = false,
        columnOffset = 0
    } = options;
    const imageCache = new Map();
    let unsupportedImages = 0;
    for (let index = 0; index < records.length; index += 1) {
        const record = records[index];
        const rowValues = [
            ...(sequence ? [index + 1] : []),
            ...fields.map(field => formatEquipmentExportValue(field, record, dateFields))
        ];
        const row = worksheet.addRow(rowValues);
        row.eachCell({ includeEmpty: true }, cell => {
            cell.alignment = { vertical: 'top', wrapText: true };
        });
        for (const field of imageFields) {
            const fieldIndex = fields.indexOf(field);
            if (fieldIndex < 0) continue;
            unsupportedImages += await addEquipmentExportImage(
                workbook,
                worksheet,
                row,
                fieldIndex + columnOffset,
                record[field],
                imageCache
            );
        }
    }
    return unsupportedImages;
}

async function createEquipmentLogExportWorkbook(records) {
    if (typeof ExcelJS === 'undefined') throw new Error('Không tải được thư viện tạo file Excel.');
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'To-Do List';
    workbook.created = new Date();
    const worksheet = workbook.addWorksheet('NHAT KY THIET BI');
    worksheet.columns = [14, 22, 32, 28, 40, 20, 20, 22, 32, 28, 40, 20, 20, 34, 32, 16]
        .map(width => ({ width }));
    const groupHeaders = Array(equipmentLogFields.length).fill('');
    groupHeaders[0] = 'NHẬT KÝ THIẾT BỊ';
    groupHeaders[1] = 'THÔNG TIN GỬI';
    groupHeaders[7] = 'THÔNG TIN NHẬN';
    groupHeaders[13] = 'THÔNG TIN TRẢ';
    worksheet.addRow(groupHeaders);
    worksheet.mergeCells('B1:G1');
    worksheet.mergeCells('H1:M1');
    worksheet.mergeCells('N1:P1');
    worksheet.addRow(equipmentLogFields.map(field => equipmentLogFieldLabels[field].toUpperCase()));
    const unsupportedImages = await addEquipmentExportRows(
        workbook,
        worksheet,
        records,
        equipmentLogFields,
        {
            dateFields: equipmentLogImportDateFields,
            imageFields: equipmentLogImportImageFields
        }
    );
    styleEquipmentExportWorksheet(worksheet, equipmentLogFields.length);
    return { workbook, unsupportedImages };
}

async function createEquipmentProposalExportWorkbook(records) {
    if (typeof ExcelJS === 'undefined') throw new Error('Không tải được thư viện tạo file Excel.');
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'To-Do List';
    workbook.created = new Date();
    const worksheet = workbook.addWorksheet('PHIEU DE XUAT CCDC');
    worksheet.columns = [8, 22, 14, 36, 32, 36, 22, 28, 16, 36, 16, 24, 20, 16, 24, 16, 24, 24, 40]
        .map(width => ({ width }));
    const groupHeaders = Array(equipmentProposalFields.length + 1).fill('');
    groupHeaders[1] = 'THÔNG TIN ĐỀ XUẤT';
    groupHeaders[7] = 'TIẾP NHẬN';
    groupHeaders[9] = 'QUY TRÌNH IT';
    groupHeaders[15] = 'KẾT QUẢ';
    worksheet.addRow(groupHeaders);
    worksheet.mergeCells('B1:G1');
    worksheet.mergeCells('H1:I1');
    worksheet.mergeCells('J1:O1');
    worksheet.mergeCells('P1:S1');
    worksheet.addRow(['STT', ...equipmentProposalFields.map(field =>
        equipmentProposalFieldLabels[field].toUpperCase()
    )]);
    const unsupportedImages = await addEquipmentExportRows(
        workbook,
        worksheet,
        records,
        equipmentProposalFields,
        {
            dateFields: equipmentProposalDateFields,
            imageFields: equipmentProposalImageFields,
            sequence: true,
            columnOffset: 1
        }
    );
    styleEquipmentExportWorksheet(worksheet, equipmentProposalFields.length + 1);
    return { workbook, unsupportedImages };
}

function getEquipmentExportDateSuffix() {
    const now = new Date();
    return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
}

async function exportEquipmentWorkbook(button, records, createWorkbook, filename, label) {
    if (!isAdmin()) {
        await showCustomAlert('Bạn không có quyền xuất file Excel.');
        return;
    }
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = 'Đang xuất...';
    try {
        const { workbook, unsupportedImages } = await createWorkbook(records);
        await downloadTaskWorkbook(workbook, `${filename}_${getEquipmentExportDateSuffix()}.xlsx`);
        await showCustomAlert(
            `Đã xuất ${records.length} ${label}.` +
            (unsupportedImages
                ? `<br>${unsupportedImages} ảnh có định dạng không hỗ trợ nên không được nhúng vào file.`
                : '')
        );
    } catch (error) {
        console.error(`Không thể xuất Excel ${label}:`, error);
        const message = escapeEquipmentProposalImportHtml(error?.message || String(error));
        await showCustomAlert(`Không thể xuất Excel: ${message}`);
    } finally {
        button.disabled = false;
        button.textContent = originalText;
    }
}

async function deleteAllEquipmentRecords(path, label, button, reloadRecords) {
    if (!isAdmin()) {
        await showCustomAlert('Bạn không có quyền xóa dữ liệu.');
        return;
    }
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = 'Đang xóa...';
    try {
        const snapshot = await get(ref(db, path));
        let count = 0;
        snapshot.forEach(() => {
            count += 1;
        });
        if (!count) {
            await showCustomAlert(`Không có ${label} nào để xóa.`);
            return;
        }
        const confirmed = await showCustomConfirm(
            `Bạn sắp xóa toàn bộ ${count} ${label}. Thao tác này không thể hoàn tác. Bạn có chắc chắn muốn tiếp tục?`
        );
        if (!confirmed) return;
        await remove(ref(db, path));
        await showCustomAlert(`Đã xóa toàn bộ ${count} ${label}.`);
        await reloadRecords();
    } catch (error) {
        console.error(`Không thể xóa toàn bộ ${label}:`, error);
        const message = escapeEquipmentProposalImportHtml(error?.message || String(error));
        await showCustomAlert(`Không thể xóa toàn bộ dữ liệu: ${message}`);
    } finally {
        button.disabled = false;
        button.textContent = originalText;
    }
}

function escapeEquipmentProposalImportHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

const equipmentProposalPageSize = 50;
let equipmentProposalPage = 1;
let equipmentProposalRecords = [];
const equipmentProposalForm = document.getElementById('equipmentProposalForm');
const equipmentProposalUnitInput = equipmentProposalForm.elements.namedItem('unit');
const equipmentProposalProposerInput = equipmentProposalForm.elements.namedItem('proposer');

equipmentProposalDateFields.forEach(field => {
    const input = equipmentProposalForm.elements.namedItem(field);
    input.addEventListener('change', () => {
        delete input.dataset.unknownDate;
    });
});

equipmentProposalUnitInput.addEventListener('input', () => {
    if (equipmentProposalUnitInput.value === selectedEquipmentProposalUnit) return;
    selectedEquipmentProposalUnit = '';
    equipmentProposalProposerInput.value = '';
    equipmentProposalProposerInput.disabled = true;
    equipmentProposalProposerInput.placeholder = 'Chọn đơn vị trước';
});

function createEquipmentProposalActionButtons(record) {
    const actions = document.createElement('div');
    actions.className = 'equipment-log-row-actions';
    [
        ['edit', '✎', 'Sửa phiếu đề xuất CCDC', 'Sửa'],
        ['duplicate', '⧉', 'Nhân bản phiếu đề xuất CCDC', 'Nhân bản'],
        ['delete', '🗑', 'Xóa phiếu đề xuất CCDC', 'Xóa']
    ].forEach(([action, icon, label, title]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.equipmentProposalAction = action;
        button.dataset.equipmentProposalId = record.id;
        button.textContent = icon;
        button.setAttribute('aria-label', label);
        button.title = title;
        actions.appendChild(button);
    });
    return actions;
}

function appendEquipmentProposalValue(container, field, record, isCard = false) {
    const value = String(record[field] || '');
    if (equipmentProposalImageFields.includes(field)) {
        const imageLink = createImageLink(
            value,
            isCard ? 'equipment-log-card-image' : 'equipment-log-table-image'
        );
        if (imageLink) container.appendChild(imageLink);
        else container.textContent = value || '—';
        return;
    }
    if (equipmentProposalDateFields.includes(field)) {
        container.textContent = value ? formatDisplayDate(value) : '—';
        return;
    }
    if (field === 'status' || field === 'resendToPns') {
        if (!value) {
            container.textContent = '—';
            return;
        }
        const status = document.createElement('span');
        status.className = 'equipment-log-status equipment-proposal-state';
        const statusClass = equipmentProposalStatusClasses[value];
        if (statusClass) status.classList.add(statusClass);
        status.textContent = value;
        container.appendChild(status);
        return;
    }
    container.textContent = value || '—';
}

function appendEquipmentProposalCardField(container, field, record) {
    const item = document.createElement('div');
    item.className = 'equipment-log-card-detail';
    const label = document.createElement('dt');
    label.textContent = equipmentProposalFieldLabels[field];
    const value = document.createElement('dd');
    appendEquipmentProposalValue(value, field, record, true);
    item.append(label, value);
    container.appendChild(item);
}

function appendEquipmentProposalCard(container, record, number) {
    const card = document.createElement('article');
    card.className = 'equipment-log-card';
    const heading = document.createElement('div');
    heading.className = 'equipment-log-card-heading';
    const date = document.createElement('span');
    date.className = 'equipment-log-card-date';
    date.textContent = `${number}. ${record.requestDate ? formatDisplayDate(record.requestDate) : '—'}`;
    heading.appendChild(date);
    if (record.status) {
        const status = document.createElement('span');
        status.className = 'equipment-log-status equipment-proposal-state';
        const statusClass = equipmentProposalStatusClasses[record.status];
        if (statusClass) status.classList.add(statusClass);
        status.textContent = record.status;
        heading.appendChild(status);
    }

    const title = document.createElement('h3');
    title.className = 'equipment-log-card-title';
    title.textContent = record.itemName || 'Phiếu đề xuất CCDC';
    const primaryFields = document.createElement('div');
    ['unit', 'proposer', 'reason'].forEach(field => {
        const item = document.createElement('div');
        item.className = 'equipment-log-card-field';
        if (field === 'reason') item.classList.add('equipment-log-card-reason');
        const label = document.createElement('span');
        label.className = 'equipment-log-card-field-label';
        label.textContent = equipmentProposalFieldLabels[field];
        const value = document.createElement('span');
        value.className = 'equipment-log-card-field-value';
        appendEquipmentProposalValue(value, field, record, true);
        item.append(label, value);
        primaryFields.appendChild(item);
    });

    const details = document.createElement('details');
    details.className = 'equipment-log-card-details';
    const summary = document.createElement('summary');
    summary.textContent = 'Xem thêm';
    details.addEventListener('toggle', () => {
        summary.textContent = details.open ? 'Thu gọn' : 'Xem thêm';
    });
    const detailList = document.createElement('dl');
    detailList.className = 'equipment-log-card-detail-list';
    equipmentProposalFields.forEach(field => {
        if (['unit', 'requestDate', 'proposer', 'itemName', 'reason', 'status'].includes(field)) return;
        appendEquipmentProposalCardField(detailList, field, record);
    });
    details.append(summary, detailList);

    const actions = createEquipmentProposalActionButtons(record);
    actions.classList.add('equipment-log-card-actions');
    card.append(heading, title, primaryFields, details, actions);
    container.appendChild(card);
}

function appendEquipmentProposalCell(row, field, record) {
    const cell = document.createElement('td');
    appendEquipmentProposalValue(cell, field, record);
    row.appendChild(cell);
}

function renderEquipmentProposalPage() {
    const rows = document.getElementById('equipmentProposalRows');
    const cards = document.getElementById('equipmentProposalCards');
    const count = document.getElementById('equipmentProposalCount');
    const pageInfo = document.getElementById('equipmentProposalPageInfo');
    const previousButton = document.getElementById('equipmentProposalPrevPageBtn');
    const nextButton = document.getElementById('equipmentProposalNextPageBtn');
    if (!rows || !count) return;

    const pageCount = Math.max(1, Math.ceil(equipmentProposalRecords.length / equipmentProposalPageSize));
    equipmentProposalPage = Math.min(Math.max(1, equipmentProposalPage), pageCount);
    count.textContent = `${equipmentProposalRecords.length} phiếu đề xuất`;
    if (pageInfo) pageInfo.textContent = `Trang ${equipmentProposalPage} / ${pageCount}`;
    if (previousButton) previousButton.disabled = equipmentProposalPage <= 1;
    if (nextButton) nextButton.disabled = equipmentProposalPage >= pageCount;
    rows.replaceChildren();
    cards?.replaceChildren();

    if (!equipmentProposalRecords.length) {
        const emptyRow = document.createElement('tr');
        const emptyCell = document.createElement('td');
        emptyCell.colSpan = equipmentProposalFields.length + 2;
        emptyCell.className = 'equipment-log-empty';
        emptyCell.textContent = 'Chưa có phiếu đề xuất CCDC.';
        emptyRow.appendChild(emptyCell);
        rows.appendChild(emptyRow);
        if (cards) {
            const emptyMessage = document.createElement('p');
            emptyMessage.className = 'equipment-log-card-empty';
            emptyMessage.textContent = 'Chưa có phiếu đề xuất CCDC.';
            cards.appendChild(emptyMessage);
        }
        return;
    }

    const pageStart = (equipmentProposalPage - 1) * equipmentProposalPageSize;
    equipmentProposalRecords.slice(pageStart, pageStart + equipmentProposalPageSize).forEach((record, offset) => {
        const row = document.createElement('tr');
        const number = document.createElement('td');
        number.textContent = String(pageStart + offset + 1);
        row.appendChild(number);
        equipmentProposalFields.forEach(field => appendEquipmentProposalCell(row, field, record));
        const actionsCell = document.createElement('td');
        actionsCell.appendChild(createEquipmentProposalActionButtons(record));
        row.appendChild(actionsCell);
        rows.appendChild(row);
        if (cards) appendEquipmentProposalCard(cards, record, pageStart + offset + 1);
    });
}

async function loadEquipmentProposalRecords() {
    const rows = document.getElementById('equipmentProposalRows');
    const count = document.getElementById('equipmentProposalCount');
    if (!rows || !count || !isAdmin()) return;
    rows.replaceChildren();
    document.getElementById('equipmentProposalCards')?.replaceChildren();
    count.textContent = 'Đang tải phiếu đề xuất...';
    try {
        const snapshot = await get(ref(db, 'equipmentSupplyProposals'));
        const records = [];
        if (snapshot.exists()) {
            snapshot.forEach(child => {
                const value = child.val();
                if (value && typeof value === 'object') records.push({ id: child.key, ...value });
            });
        }
        records.sort((first, second) =>
            String(second.requestDate || '').localeCompare(String(first.requestDate || '')) ||
            String(first.id).localeCompare(String(second.id))
        );
        equipmentProposalRecords = records;
        renderEquipmentProposalPage();
    } catch (error) {
        console.error('Không thể tải phiếu đề xuất CCDC:', error);
        count.textContent = 'Không thể tải phiếu đề xuất CCDC.';
        const errorRow = document.createElement('tr');
        const errorCell = document.createElement('td');
        errorCell.colSpan = equipmentProposalFields.length + 2;
        errorCell.className = 'equipment-log-empty';
        errorCell.textContent = 'Tải phiếu đề xuất thất bại. Vui lòng đóng và mở lại mục này.';
        errorRow.appendChild(errorCell);
        rows.appendChild(errorRow);
        await showCustomAlert(`Không thể tải phiếu đề xuất CCDC: ${error?.message || String(error)}`);
    }
}

function openEquipmentProposalEditor(record = null, isDuplicate = false) {
    if (!isAdmin()) return;
    const form = equipmentProposalForm;
    const editorModal = document.getElementById('equipmentProposalEditorModal');
    const parentModal = document.getElementById('equipmentProposalModal');
    form.reset();
    realtimeImageFiles.clear();
    form.elements.namedItem('id').value = isDuplicate ? '' : (record?.id || '');
    form.elements.namedItem('requestDate').value = record?.requestDate || '';
    equipmentProposalFields.forEach(field => {
        const input = form.elements.namedItem(field);
        if (field === 'requestDate') return;
        if (field === 'approver') {
            input.value = record?.approver ||
                'NGUYỄN TIẾN HẢI - VP Công ty - Phó phòng Kinh doanh & Marketing - Phụ trách CNTT';
        }
        else input.value = record?.[field] || '';
    });
    equipmentProposalDateFields.forEach(field => {
        const input = form.elements.namedItem(field);
        input.dataset.unknownDate = record?.[field] === '?' ? '?' : '';
    });
    equipmentProposalImageFields.forEach(field => setImagePreview(field, record?.[field] || ''));
    selectedEquipmentProposalUnit = record?.unit || '';
    equipmentProposalProposerInput.disabled = !selectedEquipmentProposalUnit;
    equipmentProposalProposerInput.placeholder = selectedEquipmentProposalUnit
        ? 'Chọn người đề xuất'
        : 'Chọn đơn vị trước';
    document.getElementById('equipmentProposalEditorTitle').textContent = isDuplicate
        ? 'Nhân bản phiếu đề xuất CCDC'
        : record
            ? 'Sửa phiếu đề xuất CCDC'
            : 'Thêm phiếu đề xuất CCDC';
    closeMenuDetailModal(parentModal, false);
    editorModal.classList.add('show');
    editorModal.setAttribute('aria-hidden', 'false');
    syncEquipmentLogScrollLock();
    equipmentProposalUnitInput.focus();
}

function returnToEquipmentProposalList() {
    const editorModal = document.getElementById('equipmentProposalEditorModal');
    const parentModal = document.getElementById('equipmentProposalModal');
    closeMenuDetailModal(editorModal, false);
    parentModal.classList.add('show');
    parentModal.setAttribute('aria-hidden', 'false');
    syncEquipmentLogScrollLock();
    document.getElementById('equipmentProposalAddBtn')?.focus();
}

document.getElementById('equipmentProposalPrevPageBtn')?.addEventListener('click', () => {
    if (equipmentProposalPage <= 1) return;
    equipmentProposalPage -= 1;
    renderEquipmentProposalPage();
});
document.getElementById('equipmentProposalNextPageBtn')?.addEventListener('click', () => {
    const pageCount = Math.ceil(equipmentProposalRecords.length / equipmentProposalPageSize);
    if (equipmentProposalPage >= pageCount) return;
    equipmentProposalPage += 1;
    renderEquipmentProposalPage();
});
const equipmentProposalImportButton = document.getElementById('equipmentProposalImportBtn');
const equipmentProposalImportFile = document.getElementById('equipmentProposalImportFile');
equipmentProposalImportButton?.addEventListener('click', async () => {
    if (!isAdmin()) {
        await showCustomAlert('Bạn không có quyền nhập phiếu đề xuất CCDC.');
        return;
    }
    equipmentProposalImportFile?.click();
});
equipmentProposalImportFile?.addEventListener('change', async () => {
    const file = equipmentProposalImportFile.files?.[0];
    if (!file) return;
    if (!isAdmin()) {
        equipmentProposalImportFile.value = '';
        await showCustomAlert('Bạn không có quyền nhập phiếu đề xuất CCDC.');
        return;
    }

    equipmentProposalImportButton.disabled = true;
    equipmentProposalImportButton.textContent = 'Đang đọc Excel...';
    try {
        if (!/\.(xlsx|xls)$/i.test(file.name)) {
            throw new Error('Vui lòng chọn file Excel .xlsx hoặc .xls.');
        }
        if (file.size > 10 * 1024 * 1024) {
            throw new Error('File Excel không được vượt quá 10 MB.');
        }
        if (typeof XLSX === 'undefined') {
            throw new Error('Không tải được thư viện đọc Excel. Vui lòng tải lại trang.');
        }
        const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
        const parsed = parseEquipmentProposalExcel(workbook);

        const sample = parsed.records.slice(0, 3).map((record, index) =>
            `${index + 1}. ${record.unit} — ${formatDisplayDate(record.requestDate)} — ${record.itemName}`
        ).map(escapeEquipmentProposalImportHtml).join('<br>');
        const importNotes = [];
        if (parsed.nonImageValueCount) {
            importNotes.push(
                `${parsed.nonImageValueCount} ô ảnh không phải đường dẫn ảnh sẽ được giữ dưới dạng chữ, không hiển thị như hình.`
            );
        }
        if (parsed.invalidDateCount) {
            importNotes.push(`${parsed.invalidDateCount} ngày không hợp lệ sẽ được để trống.`);
        }
        const confirmed = await showCustomConfirm(
            `File: ${escapeEquipmentProposalImportHtml(file.name)}<br>` +
            `Sheet: ${escapeEquipmentProposalImportHtml(parsed.sheetName)}<br>` +
            `Sẽ thêm ${parsed.records.length} phiếu mới. Dữ liệu hiện có sẽ được giữ nguyên.<br><br>` +
            (importNotes.length ? `<strong>Lưu ý:</strong><br>${importNotes.join('<br>')}<br><br>` : '') +
            `<strong>Xem trước:</strong><br>${sample}<br><br>Bạn muốn tiếp tục nhập?`
        );
        if (!confirmed) return;

        equipmentProposalImportButton.textContent = 'Đang lưu dữ liệu...';
        const now = Date.now();
        const updates = {};
        parsed.records.forEach(record => {
            const recordId = push(ref(db, 'equipmentSupplyProposals')).key;
            if (!recordId) throw new Error('Không thể tạo mã phiếu đề xuất.');
            updates[`equipmentSupplyProposals/${recordId}`] = {
                ...record,
                createdAt: now,
                updatedAt: now
            };
        });
        await update(ref(db), updates);
        await loadEquipmentProposalRecords();
        await showCustomAlert(`Đã nhập thành công ${parsed.records.length} phiếu đề xuất CCDC.`);
    } catch (error) {
        console.error('Lỗi nhập Excel phiếu đề xuất CCDC:', error);
        await showCustomAlert(`Không thể nhập file Excel: ${error?.message || String(error)}`);
    } finally {
        equipmentProposalImportFile.value = '';
        equipmentProposalImportButton.disabled = false;
        equipmentProposalImportButton.textContent = '📥 Nhập Excel';
    }
});
document.getElementById('equipmentProposalExportBtn')?.addEventListener('click', async event => {
    await exportEquipmentWorkbook(
        event.currentTarget,
        equipmentProposalRecords,
        createEquipmentProposalExportWorkbook,
        'phieu_de_xuat_ccdc',
        'phiếu đề xuất CCDC'
    );
});
document.getElementById('equipmentProposalDeleteAllBtn')?.addEventListener('click', async event => {
    await deleteAllEquipmentRecords(
        'equipmentSupplyProposals',
        'phiếu đề xuất CCDC',
        event.currentTarget,
        loadEquipmentProposalRecords
    );
});
document.getElementById('equipmentProposalAddBtn')?.addEventListener('click', () => openEquipmentProposalEditor());
document.getElementById('equipmentProposalCancelBtn')?.addEventListener('click', returnToEquipmentProposalList);

document.getElementById('equipmentProposalTableWrap')?.addEventListener('click', async event => {
    const button = event.target.closest('button[data-equipment-proposal-action]');
    if (!button || !isAdmin()) return;
    const recordId = button.dataset.equipmentProposalId;
    if (button.dataset.equipmentProposalAction === 'edit' ||
        button.dataset.equipmentProposalAction === 'duplicate') {
        try {
            const snapshot = await get(ref(db, `equipmentSupplyProposals/${recordId}`));
            if (!snapshot.exists()) {
                await showCustomAlert('Phiếu đề xuất này không còn tồn tại. Vui lòng tải lại danh sách.');
                await loadEquipmentProposalRecords();
                return;
            }
            const record = { id: recordId, ...snapshot.val() };
            openEquipmentProposalEditor(
                record,
                button.dataset.equipmentProposalAction === 'duplicate'
            );
        } catch (error) {
            console.error('Không thể mở phiếu đề xuất CCDC:', error);
            await showCustomAlert(`Không thể mở phiếu đề xuất: ${error?.message || String(error)}`);
            await loadEquipmentProposalRecords();
        }
        return;
    }
    if (!await showCustomConfirm('Bạn có chắc muốn xóa phiếu đề xuất CCDC này?')) return;
    try {
        await remove(ref(db, `equipmentSupplyProposals/${recordId}`));
        await loadEquipmentProposalRecords();
    } catch (error) {
        console.error('Không thể xóa phiếu đề xuất CCDC:', error);
        await showCustomAlert(`Không thể xóa phiếu đề xuất: ${error?.message || String(error)}`);
    }
});

equipmentProposalForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!isAdmin()) {
        await showCustomAlert('Bạn không có quyền cập nhật phiếu đề xuất CCDC.');
        return;
    }
    const id = equipmentProposalForm.elements.namedItem('id').value;
    const record = {};
    equipmentProposalFields.forEach(field => {
        const input = equipmentProposalForm.elements.namedItem(field);
        const value = String(input.value || '').trim();
        record[field] = equipmentProposalDateFields.includes(field) &&
            !value && input.dataset.unknownDate === '?'
            ? '?'
            : value;
    });
    const hasInvalidDate = equipmentProposalDateFields.some(field =>
        record[field] && record[field] !== '?' && !isValidYmd(record[field])
    );
    if (hasInvalidDate || !record.unit || !record.proposer || !record.itemName) {
        await showCustomAlert('Vui lòng nhập đơn vị, người đề xuất và tên CCDC; các ngày nếu nhập cần hợp lệ.');
        return;
    }

    const saveButton = document.getElementById('equipmentProposalSaveBtn');
    const saveButtonText = saveButton.textContent;
    saveButton.disabled = true;
    saveButton.textContent = 'Đang nén ảnh và lưu...';
    try {
        const recordId = id || push(ref(db, 'equipmentSupplyProposals')).key;
        if (!recordId) throw new Error('Không thể tạo mã phiếu đề xuất.');
        for (const field of equipmentProposalImageFields) {
            const file = realtimeImageFiles.get(field);
            if (file) record[field] = await compressImageForRealtimeDatabase(file);
        }
        const now = Date.now();
        if (id) {
            await update(ref(db, `equipmentSupplyProposals/${recordId}`), {
                ...record,
                updatedAt: now
            });
        } else {
            await set(ref(db, `equipmentSupplyProposals/${recordId}`), {
                ...record,
                createdAt: now,
                updatedAt: now
            });
        }
        returnToEquipmentProposalList();
        await loadEquipmentProposalRecords();
    } catch (error) {
        console.error('Không thể lưu phiếu đề xuất CCDC:', error);
        const errorDetails = [error?.code, error?.message || String(error)].filter(Boolean).join(' - ');
        await showCustomAlert(`Không thể lưu phiếu đề xuất: ${errorDetails}`);
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = saveButtonText;
    }
});

function closeMenuDetailModal(menuModal, restoreFocus = true) {
    if (!menuModal) return;
    menuModal.classList.remove('show');
    menuModal.setAttribute('aria-hidden', 'true');
    syncEquipmentLogScrollLock();
    if (menuModal.id === 'scheduleEditorModal') {
        setScheduleFormMode();
        if (restoreFocus && scheduleManagementModalIsOpen() && openScheduleFormBtn) {
            openScheduleFormBtn.focus();
            return;
        }
    }
    if (menuModal.id === 'employeeEditModal' && restoreFocus && employeeEditReturnFocus?.isConnected) {
        employeeEditReturnFocus.focus();
        return;
    }
    if (restoreFocus && menuToggleBtn && menuToggleBtn.style.display !== 'none') menuToggleBtn.focus();
}

function syncEquipmentLogScrollLock() {
    const equipmentLogModal = document.getElementById('equipmentLogModal');
    const equipmentLogEditorModal = document.getElementById('equipmentLogEditorModal');
    const equipmentProposalModal = document.getElementById('equipmentProposalModal');
    const equipmentProposalEditorModal = document.getElementById('equipmentProposalEditorModal');
    const isOpen = [
        equipmentLogModal,
        equipmentLogEditorModal,
        equipmentProposalModal,
        equipmentProposalEditorModal
    ]
        .some(modal => modal?.classList.contains('show'));
    document.documentElement.classList.toggle('equipment-log-open', isOpen);
}

function scheduleManagementModalIsOpen() {
    const modal = document.getElementById('scheduleManagementModal');
    return Boolean(modal && modal.classList.contains('show'));
}

document.querySelectorAll('.menu-category-toggle[aria-controls]').forEach(button => {
    button.addEventListener('click', () => {
        const submenu = document.getElementById(button.getAttribute('aria-controls'));
        if (!submenu) {
            console.error(`Không tìm thấy menu con: ${button.getAttribute('aria-controls')}`);
            return;
        }
        const isExpanded = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', String(!isExpanded));
        submenu.hidden = isExpanded;
    });
});

document.querySelectorAll('.menu-category-btn[data-menu-modal]').forEach(button => {
    button.addEventListener('click', () => {
        if (!isAdmin()) return;
        const menuModal = document.getElementById(button.dataset.menuModal);
        if (!menuModal) {
            console.error(`Không tìm thấy modal menu: ${button.dataset.menuModal}`);
            return;
        }
        if (menuModal.id === 'scheduleManagementModal') {
            setScheduleTypeMode(button.dataset.scheduleType);
            setScheduleFormMode();
            menuModal.dataset.scheduleType = button.dataset.scheduleType;
        } else {
            delete menuModal.dataset.scheduleType;
        }
        const openMenuModal = menuDetailModals.find(modal => modal.classList.contains('show'));
        if (openMenuModal) closeMenuDetailModal(openMenuModal, false);
        if (sideMenuPanel) sideMenuPanel.classList.remove('show');
        syncMenuToggleVisibility();
        menuModal.classList.add('show');
        menuModal.setAttribute('aria-hidden', 'false');
        syncEquipmentLogScrollLock();
        const closeButton = menuModal.querySelector('.menu-detail-close');
        if (closeButton) closeButton.focus();
        if (menuModal.id === 'scheduleManagementModal') loadScheduleList();
        if (menuModal.id === 'nbItScheduleModal') loadNbItSchedule();
        if (menuModal.id === 'employeesModal') loadEmployees();
        if (menuModal.id === 'taskTemplateModal') refreshTaskTemplateStatus();
        if (menuModal.id === 'equipmentLogModal') loadEquipmentLog();
        if (menuModal.id === 'equipmentProposalModal') loadEquipmentProposalRecords();
    });
});

const nbItToday = new Date();
nbItYearInput.value = String(nbItToday.getFullYear());
nbItMonthFilter.value = String(nbItToday.getMonth() + 1);
nbItAddBtn.addEventListener('click', () => openNbItEntryForm());
nbItAddDesktopBtn.addEventListener('click', () => openNbItEntryForm());
nbItDeleteAllBtn.addEventListener('click', async () => {
    if (!isAdmin()) return;
    const userId = getCurrentUserId();
    nbItDeleteAllBtn.disabled = true;
    try {
        if (!userId) throw new Error('Không xác định được tài khoản đang đăng nhập.');
        const schedulesSnapshot = await get(nbItScheduleRef());
        if (userId !== getCurrentUserId() || !isAdmin()) {
            throw new Error('Tài khoản đã thay đổi. Vui lòng thử lại.');
        }
        let scheduleCount = 0;
        schedulesSnapshot.forEach(() => {
            scheduleCount += 1;
        });
        if (!scheduleCount) {
            await showCustomAlert('Hiện không có lịch NB - IT để xóa.');
            return;
        }
        const confirmed = await showCustomConfirm(
            `Bạn sắp xóa toàn bộ ${scheduleCount} lịch NB - IT của tài khoản này, ở tất cả các năm. Thao tác này không thể hoàn tác.<br>Bạn có chắc chắn muốn tiếp tục?`
        );
        if (!confirmed) return;
        if (userId !== getCurrentUserId() || !isAdmin()) {
            throw new Error('Tài khoản đã thay đổi. Vui lòng thử lại.');
        }
        await remove(nbItScheduleRef());
        closeNbItEntryModal(false);
        resetNbItEntryForm();
        nbItSelectedCells.clear();
        nbItBulkSelectionMode = false;
        await loadNbItSchedule();
        await showCustomAlert(`Đã xóa toàn bộ ${scheduleCount} lịch NB - IT.`);
    } catch (error) {
        console.error('Lỗi xóa toàn bộ lịch NB - IT:', error);
        await showCustomAlert(`Không thể xóa toàn bộ lịch NB - IT: ${error?.message || String(error)}`);
    } finally {
        nbItDeleteAllBtn.disabled = false;
    }
});
nbItSelectionModeBtn.addEventListener('click', () => {
    nbItBulkSelectionMode = !nbItBulkSelectionMode;
    updateNbItSelectionControls();
});
nbItClearSelectionBtn.addEventListener('click', () => {
    nbItSelectedCells.clear();
    renderNbItCalendar();
    updateNbItSelectionControls();
});
nbItSaveSelectionBtn.addEventListener('click', async () => {
    if (!isAdmin() || nbItSelectedCells.size === 0) return;
    const userId = getCurrentUserId();
    nbItSaveSelectionBtn.disabled = true;
    nbItSelectionModeBtn.disabled = true;
    nbItClearSelectionBtn.disabled = true;
    try {
        if (!userId) throw new Error('Không xác định được tài khoản đang đăng nhập.');
        const freshSnapshot = await get(nbItScheduleRef());
        if (userId !== getCurrentUserId()) throw new Error('Tài khoản đã thay đổi. Vui lòng thử lại.');
        const currentEntries = nbItScheduleEntriesFromSnapshot(freshSnapshot, nbItEmployees);
        const conflicts = [...nbItSelectedCells.values()].filter(selected =>
            currentEntries.some(entry =>
                entry.employeeKey === selected.employeeKey &&
                entry.startDate <= selected.date &&
                entry.endDate >= selected.date
            )
        );
        if (conflicts.length) {
            await showCustomAlert(`${conflicts.length} ô trong danh sách đã có lịch. Dữ liệu chưa được lưu; tải lại lịch và chọn lại các ô trống.`);
            nbItSelectedCells.clear();
            await loadNbItSchedule();
            return;
        }
        const updates = {};
        for (const selected of nbItSelectedCells.values()) {
            const employee = nbItEmployees.find(item => item.key === selected.employeeKey);
            if (!employee || !isValidYmd(selected.date)) {
                throw new Error('Danh sách có nhân viên hoặc ngày không hợp lệ.');
            }
            const entryId = push(nbItScheduleRef()).key;
            if (!entryId) throw new Error('Không thể tạo mã cho một trong các ngày NB.');
            updates[`nbItSchedules/${userId}/${entryId}`] = {
                employeeKey: employee.key,
                employeeCode: String(employee.code || ''),
                employeeName: String(employee.name || ''),
                kind: 'NB',
                label: 'NB',
                startDate: selected.date,
                endDate: selected.date,
                createdAt: Date.now(),
                updatedAt: Date.now()
            };
        }
        if (userId !== getCurrentUserId()) throw new Error('Tài khoản đã thay đổi. Vui lòng thử lại.');
        await update(ref(db), updates);
        nbItSelectedCells.clear();
        nbItBulkSelectionMode = false;
        await loadNbItSchedule();
        await showCustomAlert(`Đã thêm NB cho ${Object.keys(updates).length} ô.`);
    } catch (error) {
        console.error('Lỗi thêm nhiều ngày NB:', error);
        await showCustomAlert(`Không thể thêm các ngày NB: ${error?.message || String(error)}`);
    } finally {
        nbItSaveSelectionBtn.disabled = nbItSelectedCells.size === 0;
        nbItSelectionModeBtn.disabled = false;
        nbItClearSelectionBtn.disabled = false;
        updateNbItSelectionControls();
    }
});
nbItCancelBtn.addEventListener('click', () => {
    closeNbItEntryModal();
});
nbItEntryCloseBtn.addEventListener('click', () => closeNbItEntryModal());
nbItEntryModal.addEventListener('click', event => {
    if (event.target === nbItEntryModal) closeNbItEntryModal();
});
nbItEntryModal.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeNbItEntryModal();
});
nbItRefreshBtn.addEventListener('click', loadNbItSchedule);
nbItImportBtn.addEventListener('click', () => {
    if (!isAdmin()) return;
    nbItImportFileInput.click();
});
nbItImportFileInput.addEventListener('change', async () => {
    const file = nbItImportFileInput.files?.[0];
    if (!file) return;
    nbItImportBtn.disabled = true;
    nbItImportBtn.textContent = 'Đang nhập...';
    try {
        await importNbItExcelFile(file);
    } catch (error) {
        console.error('Lỗi nhập Excel LỊCH NB - IT:', error);
        await showCustomAlert(`Không thể nhập file Excel: ${error?.message || String(error)}`);
    } finally {
        nbItImportFileInput.value = '';
        nbItImportBtn.disabled = false;
        nbItImportBtn.textContent = '📥 Nhập Excel';
    }
});
nbItExportBtn.addEventListener('click', async () => {
    if (!isAdmin()) return;
    nbItExportBtn.disabled = true;
    nbItExportBtn.textContent = 'Đang xuất...';
    try {
        await exportNbItSchedule();
    } catch (error) {
        console.error('Lỗi xuất Excel LỊCH NB - IT:', error);
        await showCustomAlert(`Không thể xuất file Excel: ${error?.message || String(error)}`);
    } finally {
        nbItExportBtn.disabled = false;
        nbItExportBtn.textContent = '📤 Xuất Excel';
    }
});
nbItYearInput.addEventListener('change', renderNbItCalendar);
nbItMonthFilter.addEventListener('change', renderNbItCalendar);
nbItPreviousYearBtn.addEventListener('click', () => {
    nbItYearInput.value = String(Math.max(2000, Number(nbItYearInput.value) - 1));
    renderNbItCalendar();
});
nbItNextYearBtn.addEventListener('click', () => {
    nbItYearInput.value = String(Math.min(2100, Number(nbItYearInput.value) + 1));
    renderNbItCalendar();
});
nbItKindInput.addEventListener('change', () => {
    if (!nbItEntryIdInput.value) nbItLabelInput.value = '';
    nbItLabelInput.placeholder = nbItKindInput.value === 'HD' ? 'Ví dụ: HD1' : `Mặc định: ${nbItKindInput.value}`;
    const selectedKeys = getSelectedNbItEmployeeKeys();
    renderNbItEmployeePicker(
        nbItKindInput.value === 'HD' ? selectedKeys : selectedKeys.slice(0, 1),
        nbItKindInput.value === 'HD'
    );
});
nbItCalendar.addEventListener('keydown', event => {
    const cell = event.target.closest('td[data-employee-key]');
    if (nbItBulkSelectionMode && cell && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        toggleNbItCellSelection(cell);
        return;
    }
    if (nbItBulkSelectionMode) return;
    if (!cell || (event.target !== cell && !event.target.matches('.nb-it-cell-add, .nb-it-entry-chip')) ||
        event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
    if (startNbItCellEdit(cell, event.key)) event.preventDefault();
});
nbItCalendar.addEventListener('dblclick', event => {
    const cell = event.target.closest('td[data-employee-key]');
    if (cell && !event.target.closest('button, input')) startNbItCellEdit(cell);
});
nbItCalendar.addEventListener('click', event => {
    const selectedCell = event.target.closest('td[data-employee-key]');
    if (nbItBulkSelectionMode && selectedCell) {
        toggleNbItCellSelection(selectedCell);
        return;
    }
    const entryButton = event.target.closest('.nb-it-entry-chip');
    if (entryButton) {
        const entry = nbItEntries.find(item => item.id === entryButton.dataset.entryId);
        if (entry) openNbItEntryForm(entry);
        return;
    }
    const addButton = event.target.closest('.nb-it-cell-add');
    if (addButton) openNbItEntryForm(null, addButton.dataset.employeeKey, addButton.dataset.date);
});
nbItEntryForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!isAdmin()) {
        await showCustomAlert('Bạn không có quyền quản lý LỊCH NB - IT.');
        return;
    }
    const userId = getCurrentUserId();
    const selectedEmployees = [...new Set(getSelectedNbItEmployeeKeys())]
        .map(key => nbItEmployees.find(item => item.key === key))
        .filter(Boolean);
    const startDate = nbItStartDateInput.value;
    const endDate = nbItEndDateInput.value;
    const kind = nbItKindInput.value;
    if (!userId || !selectedEmployees.length ||
        (kind !== 'HD' && selectedEmployees.length !== 1) ||
        !['NB', 'NL', 'NP', 'TC', 'TL', 'HD'].includes(kind) ||
        !isValidYmd(startDate) || !isValidYmd(endDate) || endDate < startDate) {
        await showCustomAlert('Vui lòng chọn nhân viên, loại lịch và khoảng ngày hợp lệ.');
        return;
    }
    const label = nbItLabelInput.value.trim() || (kind === 'HD' ? 'HD1' : kind);
    const entryId = nbItEntryIdInput.value;
    nbItSaveBtn.disabled = true;
    try {
        if (userId !== getCurrentUserId()) throw new Error('Tài khoản đã thay đổi. Vui lòng thử lại.');
        const latestSnapshot = await get(nbItScheduleRef());
        if (userId !== getCurrentUserId() || !isAdmin()) throw new Error('Tài khoản đã thay đổi. Vui lòng thử lại.');
        const latestEntries = nbItScheduleEntriesFromSnapshot(latestSnapshot);
        const latestEntry = entryId ? latestEntries.find(item => item.id === entryId) : null;
        if (entryId && !latestEntry) throw new Error('Lịch đã bị xóa hoặc thay đổi. Vui lòng tải lại lịch trước khi cập nhật.');
        const isEditingHdGroup = Boolean(entryId && latestEntry.kind === 'HD' && kind === 'HD');
        const entriesToReplace = entryId
            ? (isEditingHdGroup ? getNbItHdGroupEntries(latestEntry, latestEntries) : [latestEntry])
            : [];
        const replacedIds = new Set(entriesToReplace.map(item => item.id));
        const overlappingEmployees = selectedEmployees.filter(employee =>
            latestEntries.some(existing =>
                existing.employeeKey === employee.key &&
                !replacedIds.has(existing.id) &&
                existing.startDate <= endDate &&
                (existing.endDate || existing.startDate) >= startDate
            )
        );
        if (overlappingEmployees.length) {
            await showCustomAlert(`Khoảng ngày này đã có lịch cho: ${overlappingEmployees.map(item => item.name || item.code).join(', ')}.`);
            return;
        }

        const now = Date.now();
        const updates = {};
        const makeEntry = (employee, existing = null) => ({
            employeeKey: employee.key,
            employeeCode: String(employee.code || ''),
            employeeName: String(employee.name || ''),
            kind,
            label,
            startDate,
            endDate,
            createdAt: existing?.createdAt || now,
            updatedAt: now
        });

        if (isEditingHdGroup) {
            const previousByEmployee = new Map();
            entriesToReplace.forEach(existing => {
                if (!previousByEmployee.has(existing.employeeKey)) {
                    previousByEmployee.set(existing.employeeKey, existing);
                }
            });
            const retainedIds = new Set();
            selectedEmployees.forEach(employee => {
                const existing = previousByEmployee.get(employee.key);
                let targetId = existing?.id;
                if (!targetId) {
                    targetId = push(nbItScheduleRef()).key;
                    if (!targetId) throw new Error('Không thể tạo mã lịch.');
                }
                retainedIds.add(targetId);
                updates[`nbItSchedules/${userId}/${targetId}`] = makeEntry(employee, existing);
            });
            entriesToReplace.forEach(existing => {
                if (!retainedIds.has(existing.id)) updates[`nbItSchedules/${userId}/${existing.id}`] = null;
            });
        } else if (entryId) {
            updates[`nbItSchedules/${userId}/${entryId}`] = makeEntry(selectedEmployees[0], latestEntry);
            selectedEmployees.slice(1).forEach(employee => {
                const newEntryId = push(nbItScheduleRef()).key;
                if (!newEntryId) throw new Error('Không thể tạo mã lịch.');
                updates[`nbItSchedules/${userId}/${newEntryId}`] = makeEntry(employee);
            });
        } else {
            selectedEmployees.forEach(employee => {
                const newEntryId = push(nbItScheduleRef()).key;
                if (!newEntryId) throw new Error('Không thể tạo mã lịch.');
                updates[`nbItSchedules/${userId}/${newEntryId}`] = makeEntry(employee);
            });
        }
        if (userId !== getCurrentUserId() || !isAdmin()) throw new Error('Tài khoản đã thay đổi. Vui lòng thử lại.');
        await update(ref(db), updates);
        closeNbItEntryModal(false);
        resetNbItEntryForm();
        await loadNbItSchedule();
    } catch (error) {
        console.error('Lỗi lưu LỊCH NB - IT:', error);
        await showCustomAlert(`Không thể lưu lịch: ${error?.message || String(error)}`);
    } finally {
        nbItSaveBtn.disabled = false;
    }
});
nbItDeleteBtn.addEventListener('click', async () => {
    if (!isAdmin() || !nbItEntryIdInput.value) return;
    const userId = getCurrentUserId();
    const entryId = nbItEntryIdInput.value;
    const entry = nbItEntries.find(item => item.id === entryId);
    const entriesToDelete = entry?.kind === 'HD' ? getNbItHdGroupEntries(entry) : entry ? [entry] : [];
    if (!entriesToDelete.length) return;
    const deleteMessage = entry?.kind === 'HD' && entriesToDelete.length > 1
        ? `Bạn có chắc chắn muốn xóa lịch công tác này của ${entriesToDelete.length} nhân viên?`
        : 'Bạn có chắc chắn muốn xóa lịch này?';
    if (!await showCustomConfirm(deleteMessage)) return;
    try {
        if (!userId || userId !== getCurrentUserId()) throw new Error('Tài khoản đã thay đổi. Vui lòng thử lại.');
        const updates = Object.fromEntries(entriesToDelete.map(item => [
            `nbItSchedules/${userId}/${item.id}`,
            null
        ]));
        await update(ref(db), updates);
        closeNbItEntryModal(false);
        resetNbItEntryForm();
        await loadNbItSchedule();
    } catch (error) {
        console.error('Lỗi xóa LỊCH NB - IT:', error);
        await showCustomAlert(`Không thể xóa lịch: ${error?.message || String(error)}`);
    }
});

document.querySelectorAll('.menu-detail-back[data-menu-parent]').forEach(button => {
    button.addEventListener('click', () => {
        const parentModal = document.getElementById(button.dataset.menuParent);
        const childModal = button.closest('.menu-detail-modal');
        if (!parentModal || !childModal) {
            console.error('Không tìm thấy modal cha hoặc modal con để quay lại.');
            return;
        }
        closeMenuDetailModal(childModal, false);
        parentModal.classList.add('show');
        parentModal.setAttribute('aria-hidden', 'false');
        const parentOptions = Array.from(parentModal.querySelectorAll(`[data-menu-modal="${childModal.id}"]`));
        const parentOption = parentOptions.find(option =>
            !option.dataset.scheduleType || option.dataset.scheduleType === childModal.dataset.scheduleType
        ) || parentOptions[0];
        if (parentOption) parentOption.focus();
    });
});

menuDetailModals.forEach(menuModal => {
    const closeButton = menuModal.querySelector('.menu-detail-close');
    if (closeButton) closeButton.addEventListener('click', () => closeMenuDetailModal(menuModal));
    menuModal.addEventListener('click', event => {
        if (event.target === menuModal) closeMenuDetailModal(menuModal);
    });
});

// Đóng menu khi click ngoài (click vào lược đồ bên ngoài)
document.addEventListener('click', (e) => {
    if (sideMenuPanel && sideMenuPanel.classList.contains('show')) {
        if (!sideMenuPanel.contains(e.target) && e.target !== menuToggleBtn) {
            sideMenuPanel.classList.remove('show');
            syncMenuToggleVisibility();
        }
    }
});

async function restoreSavedSession() {
    try {
        const session = await apiGetSession();
        if (!session?.authenticated || !session.user?.key) {
            sessionStorage.removeItem('user');
            verifiedAdminUid = null;
            return;
        }
        verifiedAdminUid = session.user.role === 'superadmin' ? (session.user.uid || null) : null;
        enterApplication(session.user);
    } catch (error) {
        console.error('Không thể khôi phục phiên đăng nhập:', error);
        sessionStorage.removeItem('user');
        verifiedAdminUid = null;
    }
}

restoreSavedSession();

// Keyboard shortcut to close modals
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (equipmentLogImageViewer.classList.contains('show')) {
            closeEquipmentLogImageViewer();
            return;
        }
        const openMenuModal = scheduleEditorModal.classList.contains('show')
            ? scheduleEditorModal
            : menuDetailModals.find(menuModal => menuModal.classList.contains('show'));
        if (openMenuModal) closeMenuDetailModal(openMenuModal);
        if (nbSelectModal && nbSelectModal.style.display === 'flex') {
            nbSelectModal.style.display = 'none';
        }
        if (sideMenuPanel && sideMenuPanel.classList.contains('show')) {
            sideMenuPanel.classList.remove('show');
            syncMenuToggleVisibility();
        }
    }
});
