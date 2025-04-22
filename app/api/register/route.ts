import { XataClient } from '../../lib/xata'
import { NextResponse } from 'next/server'

const xata = new XataClient({ apiKey: process.env.XATA_API_KEY, branch: 'main' })

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ status: 400 }, { status: 400 })
    }

    const baseUsername = email.split('@')[0]
    let username = baseUsername
    let userExists = (await xata.db.user.filter({ username }).getMany()).length > 0

    while (userExists) {
      const randomNumber = Math.floor(10 + Math.random() * 90);
      username = `${baseUsername}${randomNumber}`
      userExists = (await xata.db.user.filter({ username }).getMany()).length > 0
    }

    await xata.db.user.create({
      email: email,
      username: username,
    })

    return NextResponse.json({ status: 200 }, { status: 200 })
  } catch {
    return NextResponse.json({ status: 500 }, { status: 500 })
  }
} 