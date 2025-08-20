import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { planId, interval = 'monthly', totalCount = 12 } = body;

    const subscription = await razorpay.subscriptions.create({
      plan_id: planId,
      customer_notify: 1,
      total_count: totalCount,
      quantity: 1,
      notes: {
        interval: interval
      }
    });

    return NextResponse.json({
      subscriptionId: subscription.id,
      planId: subscription.plan_id,
      status: subscription.status
    });
  } catch (error) {
    console.error('Razorpay subscription creation failed:', error);
    return NextResponse.json(
      { error: 'Failed to create subscription' },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const {
      razorpay_payment_id,
      razorpay_subscription_id,
      razorpay_signature,
    } = body;

    // Verify the subscription signature
    const generated_signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(razorpay_subscription_id + '|' + razorpay_payment_id)
      .digest('hex');

    if (generated_signature === razorpay_signature) {
      return NextResponse.json({
        success: true,
        message: 'Subscription verified successfully'
      });
    } else {
      return NextResponse.json(
        { error: 'Invalid subscription signature' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Subscription verification failed:', error);
    return NextResponse.json(
      { error: 'Subscription verification failed' },
      { status: 500 }
    );
  }
}
