import { Client } from '@notionhq/client'

export default async function handler(req, res) {
  // CORS 헤더 (로컬 개발용)
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const token = process.env.NOTION_TOKEN
  const databaseId = process.env.NOTION_DATABASE_ID

  if (!token || !databaseId) {
    console.error('[Notion] 환경변수 누락: NOTION_TOKEN 또는 NOTION_DATABASE_ID')
    return res.status(500).json({ error: '서버 환경변수가 설정되지 않았습니다.' })
  }

  const { applicantName, applicantPhone, positionName, interviewDate, issuedAt } = req.body

  const notion = new Client({ auth: token })

  try {
    await notion.pages.create({
      parent: { database_id: databaseId },
      properties: {
        '지원자명': {
          title: [{ text: { content: applicantName || '' } }],
        },
        '연락처': {
          rich_text: [{ text: { content: applicantPhone || '' } }],
        },
        '포지션명': {
          rich_text: [{ text: { content: positionName || '' } }],
        },
        '면접일시': {
          rich_text: [{ text: { content: interviewDate || '' } }],
        },
        '발급일시': {
          rich_text: [{ text: { content: issuedAt || '' } }],
        },
      },
    })

    return res.status(200).json({ success: true })
  } catch (error) {
    console.error('[Notion] 저장 오류:', error)
    return res.status(500).json({ error: error.message })
  }
}
