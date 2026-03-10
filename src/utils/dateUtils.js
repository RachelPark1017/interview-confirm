/**
 * 면접 날짜/시간 포맷
 * @param {string} date  - "YYYY-MM-DD"
 * @param {string} time  - "HH:MM"
 * @returns {string}     - "2025년 03월 06일 14:00" 형태
 */
export function formatInterviewDateTime(date, time) {
  if (!date && !time) return ''

  let result = ''

  if (date) {
    const [year, month, day] = date.split('-')
    result += `${year}년 ${month}월 ${day}일`
  }

  if (time) {
    const [hour, minute] = time.split(':')
    const h = parseInt(hour, 10)
    const ampm = h < 12 ? '오전' : '오후'
    const displayHour = h === 0 ? 12 : h > 12 ? h - 12 : h
    result += `${date ? ' ' : ''}${ampm} ${String(displayHour).padStart(2, '0')}:${minute}`
  }

  return result
}

/**
 * 발급일 포맷
 * @param {Date} dateObj
 * @returns {string} - "2025년 03월 06일" 형태
 */
export function formatIssueDate(dateObj) {
  const year = dateObj.getFullYear()
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  const day = String(dateObj.getDate()).padStart(2, '0')
  return `${year}년 ${month}월 ${day}일`
}
