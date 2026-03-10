import styles from './DocumentPreview.module.css'
import { formatInterviewDateTime, formatIssueDate } from '../utils/dateUtils'

export default function DocumentPreview({ form, company, hrInfo }) {
  const interviewDateTime = formatInterviewDateTime(form.interviewDate, form.interviewTime)
  const issueDate = formatIssueDate(new Date())

  return (
    <div className={styles.page}>
      {/* ══ 상단 헤더: 로고 ══ */}
      <header className={styles.docHeader}>
        <img
          src="/exem-logo.png"
          alt="(주)엑셈 로고"
          className={styles.logo}
        />
      </header>

      {/* ══ 제목 ══ */}
      <div className={styles.titleBlock}>
        <h1 className={styles.docTitle}>면 접 확 인 서</h1>
      </div>

      {/* ══ 정보 테이블 ══ */}
      <table className={styles.table}>
        <colgroup>
          <col className={styles.colHeader} />
          <col className={styles.colValue} />
        </colgroup>
        <tbody>
          <TableRow label="성      명" value={form.applicantName} highlight />
          <TableRow label="연  락  처" value={form.applicantPhone} />
          <TableRow label="포 지 션 명" value={form.positionName} />
          <TableRow label="면 접 일 시" value={interviewDateTime} />
          <TableRow label="채용담당부서" value={hrInfo.name} />
          <TableRow label="채용담당부서 연락처" value={hrInfo.phone} />
        </tbody>
      </table>

      {/* ══ 표 하단 확인 문구 ══ */}
      <p className={styles.belowTableText}>
        상기와 같이 당사의 채용을 위한 면접을 진행하였기에 이를 확인합니다.
      </p>

      {/* ══ 발행일 ══ */}
      <p className={styles.issueDate}>{issueDate}</p>

      {/* ══ 회사 서명 블록 (중앙 정렬) ══ */}
      <div className={styles.signatureBlock}>
        {/* 직인이 '엑셈' 위에 찍히는 구조 */}
        <div className={styles.companyNameWrapper}>
          <span className={styles.companyFullName}>{company.fullName}</span>
          <img
            src="/exem-seal.gif"
            alt="직인"
            className={styles.sealImg}
          />
        </div>
        <p className={styles.footerRegistration}>
          사업자등록번호 : {company.registration}
        </p>
        <p className={styles.footerAddress}>{company.address}</p>
      </div>

      {/* ══ 하단 장식선 ══ */}
      <div className={styles.bottomBar} />
    </div>
  )
}

function TableRow({ label, value, highlight }) {
  return (
    <tr>
      <th className={`${styles.th} ${highlight ? styles.thHighlight : ''}`}>{label}</th>
      <td className={`${styles.td} ${highlight ? styles.tdHighlight : ''}`}>
        {value || <span className={styles.placeholder}>—</span>}
      </td>
    </tr>
  )
}
