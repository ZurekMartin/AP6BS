import { XataClient } from '../../lib/xata'
import { NextResponse } from 'next/server'

const xata = new XataClient({ apiKey: process.env.XATA_API_KEY, branch: 'main' })

export async function POST(request: Request) {
  try {
    const { email, name, image, settings, preview } = await request.json()

    if (!email || !name || !image) {
      return NextResponse.json({ status: 400 }, { status: 400 })
    }

    try {
      const existingPlan = await xata.db.history
        .filter({ email, name })
        .getFirst()
      
      if (existingPlan) {
        return NextResponse.json({ status: 409 }, { status: 409 })
      }

      let validatedPreview = '';
      if (preview && typeof preview === 'string' && preview.startsWith('data:image')) {
        validatedPreview = preview;
      }

      const newRecord = await xata.db.history.create({
        email,
        name,
        image,
        settings,
        preview: validatedPreview
      })
      
      return NextResponse.json({ 
        id: newRecord.xata_id,
        status: 201 
      }, { status: 201 })
    } catch {
      return NextResponse.json({ status: 503 }, { status: 503 })
    }
  } catch {
    return NextResponse.json({ status: 500 }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json({ status: 400 }, { status: 400 })
    }

    try {
      const historyRecords = await xata.db.history
        .filter({ email })
        .sort('xata_createdat', 'desc')
        .getAll()

      const historyData = historyRecords.map(record => ({
        id: record.xata_id,
        date: record.xata_createdat,
        name: record.name,
        image: record.image,
        preview: record.preview || '',
        settings: record.settings
      }))

      return NextResponse.json(historyData, { status: 200 })
    } catch {
      return NextResponse.json({ status: 503 }, { status: 503 })
    }
  } catch {
    return NextResponse.json({ status: 500 }, { status: 500 })
  }
}
