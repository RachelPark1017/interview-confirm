import styles from './InputForm.module.css'

export default function InputForm({ form, onChange, onExport, isExporting }) {
  return (
    <div className={styles.container}>
      <h2 className={styles.sectionTitle}>지원자 정보 입력</h2>

      {/* ── 지원자 정보 ── */}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>지원자</legend>

        <FormField
          label="성명"
          name="applicantName"
          value={form.applicantName}
          onChange={onChange}
          placeholder="홍길동"
          required
        />
        <FormField
          label="연락처"
          name="applicantPhone"
          value={form.applicantPhone}
          onChange={onChange}
          placeholder="010-0000-0000"
        />
      </fieldset>

      {/* ── 면접 정보 (포지션명 + 일시 통합) ── */}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>면접 정보</legend>

        <FormField
          label="포지션명"
          name="positionName"
          value={form.positionName}
          onChange={onChange}
          placeholder="예) 백엔드 개발자"
        />
        <FormField
          label="면접 날짜"
          name="interviewDate"
          type="date"
          value={form.interviewDate}
          onChange={onChange}
        />
        <FormField
          label="면접 시간"
          name="interviewTime"
          type="time"
          value={form.interviewTime}
          onChange={onChange}
        />
      </fieldset>

      {/* ── PDF 저장 버튼 ── */}
      <button
        className={styles.exportBtn}
        onClick={onExport}
        disabled={isExporting}
        aria-busy={isExporting}
      >
        {isExporting ? (
          <>
            <span className={styles.spinner} aria-hidden="true" />
            PDF 생성 중...
          </>
        ) : (
          <>
            <svg
              className={styles.btnIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            PDF로 저장
          </>
        )}
      </button>
    </div>
  )
}

function FormField({ label, name, type = 'text', value, onChange, placeholder, required }) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={name}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </label>
      <input
        className={styles.input}
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete="off"
      />
    </div>
  )
}
