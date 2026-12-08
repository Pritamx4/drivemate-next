import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Car from '@/models/Car';
import Booking from '@/models/Booking';
import { verifyAdminToken } from '@/lib/auth';

export async function GET() {
  try {
    await connectDB();
    const [cars, bookingCounts] = await Promise.all([
      Car.find({}).sort({ createdAt: -1 }).lean(),
      Booking.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: '$carId', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(
      bookingCounts
        .filter((item) => item._id != null)
        .map((item) => [String(item._id), item.count])
    );

    const carsWithCounts = cars.map((car) => ({
      ...car,
      bookingCount: countMap.get(String(car._id)) ?? 0,
    }));

    return NextResponse.json(carsWithCounts);
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const admin = verifyAdminToken(req);
    if (!admin) {
      return NextResponse.json({ message: 'Unauthorized - Admin token required' }, { status: 401 });
    }

    await connectDB();
    const body = await req.json();
    const car = new Car(body);
    const createdCar = await car.save();
    return NextResponse.json(createdCar, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}
