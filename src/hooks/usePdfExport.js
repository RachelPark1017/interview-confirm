import { useState } from 'react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import emailjs from '@emailjs/browser'
import { EMAILJS_CONFIG, NOTIFY_EMAILS } from '../config/emailjs'

// @emailjs/browser v4 — send() 전에 반드시 init() 호출 필요
emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey })

export function usePdfExport(notificationData) {
  const [isExporting, setIsExporting] = useState(false)

  const exportPdf = async (elementId, fileName = '면접확인서.pdf') => {
    const element = document.getElementById(elementId)
    if (!element) return

    setIsExporting(true)

    try {
      await document.fonts.ready
      await waitForImages(element)

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: false,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        imageTimeout: 0,
        onclone: (clonedDoc) => {
          const el = clonedDoc.getElementById(elementId)
          if (el) el.style.fontFamily = "'Pretendard Variable', Pretendard, 'Malgun Gothic', sans-serif"
        },
      })

      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true })
      const pdfWidth  = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      const imgHeight = pdfWidth * (canvas.height / canvas.width)

      if (imgHeight <= pdfHeight + 1) {
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, Math.min(imgHeight, pdfHeight))
      } else {
        let yOffset = 0
        while (yOffset < imgHeight) {
          const sliceHeight = Math.min(pdfHeight, imgHeight - yOffset)
          const srcY = (yOffset / imgHeight) * canvas.height
          const srcH = Math.ceil((sliceHeight / imgHeight) * canvas.height)
          const slice = document.createElement('canvas')
          slice.width  = canvas.width
          slice.height = srcH
          slice.getContext('2d').drawImage(canvas, 0, srcY, canvas.width, srcH, 0, 0, canvas.width, srcH)
          if (yOffset > 0) pdf.addPage()
          pdf.addImage(slice.toDataURL('image/png'), 'PNG', 0, 0, pdfWidth, sliceHeight)
          yOffset += pdfHeight
        }
      }

      pdf.save(fileName)

      // 이메일 발송 + Notion DB 저장 (병렬 실행)
      await Promise.allSettled([
        sendEmailNotification(notificationData),
        saveToNotion(notificationData),
      ])
      showToast('✅ 면접확인서 발급이 완료되었습니다.')

    } catch (error) {
      console.error('[usePdfExport] 오류:', error)
      alert(`PDF 생성 중 오류가 발생했습니다.\n\n오류: ${error.message}`)
    } finally {
      setIsExporting(false)
    }
  }

  return { exportPdf, isExporting }
}

function waitForImages(element) {
  const imgs = Array.from(element.querySelectorAll('img'))
  const promises = imgs.map((img) => {
    if (img.complete && img.naturalHeight !== 0) return Promise.resolve()
    return new Promise((resolve) => {
      img.onload  = resolve
      img.onerror = resolve
    })
  })
  return Promise.all(promises)
}

async function sendEmailNotification(data) {
  const { serviceId, templateId, publicKey } = EMAILJS_CONFIG
  if (!serviceId || serviceId === 'YOUR_SERVICE_ID') return
  if (!data) return

  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const issuedAt = `${now.getFullYear()}년 ${pad(now.getMonth() + 1)}월 ${pad(now.getDate())}일 ${pad(now.getHours())}:${pad(now.getMinutes())}`

  const templateParams = {
    to_emails:       NOTIFY_EMAILS,
    applicant_name:  data.applicantName  || '(미입력)',
    applicant_phone: data.applicantPhone || '(미입력)',
    position_name:   data.positionName   || '(미입력)',
    interview_date:  data.interviewDate  || '(미입력)',
    issued_at:       issuedAt,
  }

  console.log('[EmailJS] 발송 시도:', { serviceId, templateId, templateParams })

  try {
    const result = await emailjs.send(serviceId, templateId, templateParams, publicKey)
    console.log('[EmailJS] 발송 성공 ✅', result)
  } catch (err) {
    console.error('[EmailJS] 발송 실패 ❌', err)
  }
}

async function saveToNotion(data) {
  if (!data) return

  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const issuedAt = `${now.getFullYear()}년 ${pad(now.getMonth() + 1)}월 ${pad(now.getDate())}일 ${pad(now.getHours())}:${pad(now.getMinutes())}`

  try {
    const res = await fetch('/api/notion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        applicantName:  data.applicantName  || '',
        applicantPhone: data.applicantPhone || '',
        positionName:   data.positionName   || '',
        interviewDate:  data.interviewDate  || '',
        issuedAt,
      }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || `HTTP ${res.status}`)
    }

    console.log('[Notion] 저장 성공 ✅')
  } catch (err) {
    console.error('[Notion] 저장 실패 ❌', err)
  }
}

/** 화면 우하단에 3초짜리 토스트 메시지 표시 */
function showToast(message, type = 'success') {
  const toast = document.createElement('div')
  toast.textContent = message
  Object.assign(toast.style, {
    position:     'fixed',
    bottom:       '24px',
    right:        '24px',
    padding:      '12px 20px',
    borderRadius: '8px',
    background:   type === 'error' ? '#d32f2f' : '#0B1628',
    color:        '#fff',
    fontSize:     '14px',
    fontFamily:   'Pretendard, sans-serif',
    boxShadow:    '0 4px 16px rgba(0,0,0,0.25)',
    zIndex:       '9999',
    maxWidth:     '360px',
    lineHeight:   '1.5',
    borderLeft:   `4px solid ${type === 'error' ? '#ff6b6b' : '#40E2FF'}`,
  })
  document.body.appendChild(toast)
  setTimeout(() => toast.remove(), 4000)
}
