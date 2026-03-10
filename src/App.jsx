import { useState } from 'react'
import InputForm from './components/InputForm'
import DocumentPreview from './components/DocumentPreview'
import { usePdfExport } from './hooks/usePdfExport'
import { COMPANY_INFO, HR_INFO } from './constants'
import { formatInterviewDateTime } from './utils/dateUtils'
import styles from './App.module.css'

const INITIAL_FORM = {
  applicantName: '',
  applicantPhone: '',
  positionName: '',
  interviewDate: '',
  interviewTime: '',
}

export default function App() {
  const [form, setForm] = useState(INITIAL_FORM)

  // 이메일 알림에 포함할 데이터를 훅에 미리 전달
  const { exportPdf, isExporting } = usePdfExport({
    applicantName:  form.applicantName,
    applicantPhone: form.applicantPhone,
    positionName:   form.positionName,
    interviewDate:  formatInterviewDateTime(form.interviewDate, form.interviewTime),
  })

  /** 저장 파일명: 면접확인서_지원자명_날짜.pdf */
  const getFileName = () => {
    const name = form.applicantName || '지원자'
    const date = form.interviewDate
      ? form.interviewDate.replace(/-/g, '')            // YYYYMMDD
      : new Date().toISOString().slice(0, 10).replace(/-/g, '')
    return `면접확인서_${name}_${date}.pdf`
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <img
            src="/exem-logo-white.png"
            alt="EXEM"
            className={styles.headerLogoImg}
          />
          <h1 className={styles.headerTitle}>면접확인서 자동 발급 시스템</h1>
        </div>
      </header>

      <main className={styles.main}>
        <aside className={styles.formPanel}>
          <InputForm
            form={form}
            onChange={handleChange}
            onExport={() => exportPdf('document-preview-root', getFileName())}
            isExporting={isExporting}
          />
        </aside>

        <section className={styles.previewPanel}>
          <p className={styles.previewLabel}>미리보기</p>
          <div className={styles.previewWrapper}>
            <div id="document-preview-root">
              <DocumentPreview form={form} company={COMPANY_INFO} hrInfo={HR_INFO} />
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
