import { NextResponse, type NextRequest } from 'next/server'
import { sanityWriteClient } from '@/src/libs/sanity'

export async function POST(req: NextRequest) {
  const { name, message, rating } = await req.json().catch(() => ({}))

  if (!name || !message || !rating) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }
  const score = Number(rating)
  if (!Number.isFinite(score) || score < 1 || score > 5) {
    return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 })
  }
  if (!sanityWriteClient) {
    return NextResponse.json({ error: 'Reviews are not configured' }, { status: 503 })
  }

  try {
    const result = await sanityWriteClient.create({
      _type: 'review',
      name: String(name).slice(0, 80),
      message: String(message).slice(0, 1200),
      rating: score,
      approved: false
    })

    return NextResponse.json({ success: true, data: { _id: result._id } }, { status: 201 })
  } catch (error) {
    console.error('Review submission error:', error)
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 })
  }
}
