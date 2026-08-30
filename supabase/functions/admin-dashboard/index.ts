// admin-dashboard — aggregates stats for the admin dashboard. Admin-gated.
import { adminClient, requireAdmin } from '../_shared/auth.ts';
import { error, handleCors, json } from '../_shared/config.ts';

Deno.serve(async (req: Request) => {
  const pre = handleCors(req);
  if (pre) return pre;

  if (!(await requireAdmin(req))) return error('Unauthorized', 401);
  if (req.method !== 'GET') return error('Method not allowed', 405);

  const db = adminClient();

  const [{ data: packages }, { data: bookings }, { data: paid }] = await Promise.all([
    db.from('packages').select('id, is_published, is_featured, title, price'),
    db.from('bookings').select('id, status, travel_date, total_amount, currency, customer_name, booking_reference, created_at, package_id, packages(title)'),
    db.from('bookings').select('total_amount, currency').eq('status', 'paid'),
  ]);

  const pkg = packages ?? [];
  const bookingsList = bookings ?? [];

  const statusCounts: Record<string, number> = {};
  for (const b of bookingsList) statusCounts[b.status] = (statusCounts[b.status] ?? 0) + 1;

  const revenueByCurrency: Record<string, number> = {};
  for (const p of paid ?? []) {
    revenueByCurrency[p.currency] = (revenueByCurrency[p.currency] ?? 0) + Number(p.total_amount ?? 0);
  }

  const upcoming = bookingsList
    .filter((b) => ['pending', 'payment_processing', 'paid'].includes(b.status) && new Date(b.travel_date) >= new Date())
    .sort((a, b) => a.travel_date.localeCompare(b.travel_date))
    .slice(0, 10);

  const packagePerf = pkg.map((p) => {
    const booked = bookingsList.filter((b) => b.package_id === p.id);
    const paidCount = booked.filter((b) => b.status === 'paid').length;
    const revenue = booked.filter((b) => b.status === 'paid').reduce((s, b) => s + Number(b.total_amount ?? 0), 0);
    return { id: p.id, title: p.title, bookings: booked.length, paid: paidCount, revenue };
  });

  return json({
    ok: true,
    stats: {
      totalPackages: pkg.length,
      publishedPackages: pkg.filter((p) => p.is_published).length,
      unpublishedPackages: pkg.filter((p) => !p.is_published).length,
      totalBookings: bookingsList.length,
      pendingPayments: (statusCounts.pending ?? 0) + (statusCounts.payment_processing ?? 0),
      paidBookings: statusCounts.paid ?? 0,
      cancelledBookings: statusCounts.cancelled ?? 0,
      revenueByCurrency,
    },
    recentBookings: bookingsList.slice(0, 10),
    upcomingTrips: upcoming,
    packagePerformance: packagePerf,
  });
});