import { XataClient } from '../../lib/xata'
import { NextResponse } from 'next/server'

const xata = new XataClient({ apiKey: process.env.XATA_API_KEY, branch: 'main' })

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json({ status: 400 }, { status: 400 })
    }

    const user = await xata.db.user.filter({ email }).getFirst()
    
    if (!user) {
      return NextResponse.json({ status: 404 }, { status: 404 })
    }

    const userData = {
      name: user.name, 
      surname: user.surname, 
      email: user.email, 
      username: user.username,
      localization: user.localization
    };

    const historyRecords = await xata.db.history
      .filter({ email })
      .sort('xata_createdat', 'desc')
      .getAll();

    const historyData = historyRecords.map(record => ({
      id: record.xata_id,
      date: record.xata_createdat,
      name: record.name,
      image: record.image || '',
      preview: record.preview || ''
    }));

    return NextResponse.json({ user: userData, history: historyData, status: 200 }, { status: 200 })
  } catch {
    return NextResponse.json({ status: 500 }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { email, updates } = await request.json()

    if (!email || !updates) {
      return NextResponse.json({ status: 400 }, { status: 400 })
    }

    const user = await xata.db.user.filter({ email }).getFirst()
    
    if (!user) {
      return NextResponse.json({ status: 404 }, { status: 404 })
    }

    if (updates.username) {
      const existingUser = await xata.db.user.filter({ username: updates.username }).getFirst()
      if (existingUser && existingUser.xata_id !== user.xata_id) {
        return NextResponse.json({ status: 409 }, { status: 409 })
      }
    }

    if (updates.localization && !['cs', 'en'].includes(updates.localization)) {
      return NextResponse.json({ status: 400 }, { status: 400 })
    }

    if (updates.id && updates.name) {
      const historyRecord = await xata.db.history.filter({ xata_id: updates.id }).getFirst()
      if (!historyRecord) {
        return NextResponse.json({ status: 404 }, { status: 404 })
      }
      await historyRecord.update({ name: updates.name })
    } else {
      await user.update(updates)
    }

    return NextResponse.json({ status: 200 }, { status: 200 })
  } catch {
    return NextResponse.json({ status: 500 }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')
    const id = searchParams.get('id')

    if (!email && !id) {
      return NextResponse.json({ status: 400 }, { status: 400 });
    }

    if (id) {
      const record = await xata.db.history.filter({ xata_id: id }).getFirst();
      if (!record) {
        return NextResponse.json({ status: 404 }, { status: 404 });
      }
      await record.delete();
    } else {
      const historyRecords = await xata.db.history.filter({ email: email as string }).getAll();
      await Promise.all(historyRecords.map(record => record.delete()));
    }

    return NextResponse.json({ status: 200 }, { status: 200 });
  } catch {
    return NextResponse.json({ status: 500 }, { status: 500 });
  }
}
