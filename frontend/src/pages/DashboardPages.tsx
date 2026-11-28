import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ArrowRight, BadgeCheck, CalendarDays, Check, CircleDollarSign, LocateFixed,
  MapPin, Plus, RefreshCw, ShieldCheck, UserRound, X,
} from "lucide-react";
import toast from "react-hot-toast";
import { bookingService, type BookingFields } from "../api/bookingService";
import { paymentService } from "../api/paymentService";
import { userService } from "../api/userService";
import { errorMessage } from "../api/client";
import { useAuth } from "../contexts/useAuth";
import { Button, Card, EmptyState, Field, InlineError, LoadingState, PageTitle, SelectField, StatusPill } from "../components/ui";
import { dateTime, money, titleCase } from "../utils/format";
import type { Booking, BookingStatus, Checkout, TravelPlan } from "../types/api";
import { bookingSchema, type BookingForm, type BookingInput } from "../features/bookings/validation";

const queryKeys = {
  bookings: ["bookings"],
  requests: ["companion-requests"],
  detail: (id: string) => ["booking", id],
  profile: ["profile"],
};

function useProfile() {
  return useQuery({ queryKey: queryKeys.profile, queryFn: async () => (await userService.me()).data });
}

export function OverviewPage() {
  const { user } = useAuth();
  const profile = useProfile();
  const bookings = useQuery({ queryKey: queryKeys.bookings, queryFn: async () => (await bookingService.list()).data, enabled: user?.role !== "COMPANION" });
  const requests = useQuery({ queryKey: queryKeys.requests, queryFn: async () => (await bookingService.companionRequests()).data, enabled: user?.role === "COMPANION" });
  if (profile.isLoading || (user?.role === "COMPANION" ? requests.isLoading : bookings.isLoading)) return <LoadingState />;
  const count = user?.role === "COMPANION" ? requests.data?.totalElements || 0 : bookings.data?.totalElements || 0;
  const records = bookings.data?.content || [];
  const upcoming = records.filter((booking) => !["COMPLETED", "CANCELLED", "DECLINED"].includes(booking.bookingStatus));
  const greeting = profile.data?.fullName.split(" ")[0] || user?.fullName.split(" ")[0];

  return <>
    <PageTitle eyebrow={user?.role === "ADMIN" ? "Operations" : "Your care space"} title={`Good to see you, ${greeting}.`} description={user?.role === "COMPANION" ? "Your companion workspace and current booking requests." : user?.role === "ADMIN" ? "A clear view of booking and companion operations." : "Your care plans, appointment details and support — all in one place."} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <Card><p className="text-sm font-medium text-muted">{user?.role === "COMPANION" ? "Open requests" : user?.role === "ADMIN" ? "Bookings in system" : "Your bookings"}</p><p className="mt-3 text-3xl font-semibold text-ink">{count}</p><p className="mt-2 text-xs text-muted">From the live booking service</p></Card>
      <Card><p className="text-sm font-medium text-muted">Account status</p><div className="mt-4"><StatusPill status={user?.companionVerificationStatus || "NOT_APPLICABLE"} /></div><p className="mt-3 text-xs text-muted">{user?.role === "COMPANION" ? "Companion verification" : "Profile is active"}</p></Card>
      <Card className="flex flex-col justify-between"><div><p className="text-sm font-medium text-muted">Need to update something?</p><p className="mt-3 text-lg font-semibold text-ink">Your profile, your details.</p></div><Link to="/app/profile" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-forest">Manage profile <ArrowRight size={16} /></Link></Card>
    </div>
    {user?.role === "FAMILY" && <div className="mt-7 grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
      <Card className="p-0"><div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6"><div><h2 className="font-semibold">Upcoming care</h2><p className="mt-1 text-xs text-muted">Your next appointment bookings</p></div><Link to="/app/bookings" className="text-sm font-semibold text-forest">View all</Link></div>
        {upcoming.slice(0, 3).map((booking) => <BookingRow key={booking.id} booking={booking} />)}
        {upcoming.length === 0 && <EmptyState icon={CalendarDays} title="Nothing scheduled yet" description="Create your first booking and keep the details right here." action={<Link to="/app/bookings/new"><Button>Plan a visit</Button></Link>} />}
      </Card>
      <Card className="flex flex-col justify-between bg-[#eaf5f0]"><div><span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-forest"><Plus size={21} /></span><h2 className="mt-5 text-xl font-semibold">Plan a visit</h2><p className="mt-2 text-sm leading-6 text-muted">Find a nearby verified companion, choose a service and review the backend estimate before confirming.</p></div><Link to="/app/bookings/new" className="mt-7"><Button>Start a booking <ArrowRight size={16} /></Button></Link></Card>
    </div>}
    {user?.role === "COMPANION" && <Card className="mt-7"><EmptyState icon={CalendarDays} title={count ? `${count} request${count === 1 ? "" : "s"} need your attention` : "All caught up"} description="Open the requests workspace to review and respond to pending bookings." action={<Link to="/app/requests"><Button>View requests</Button></Link>} /></Card>}
    {user?.role === "ADMIN" && <div className="mt-7 grid gap-5 md:grid-cols-2"><AdminQuickLink to="/app/bookings" icon={CalendarDays} title="Manage bookings" text="Review all bookings and update supported operational states." /><AdminQuickLink to="/app/admin/companions" icon={ShieldCheck} title="Review companions" text="Verify or reject companion applications waiting for review." /></div>}
  </>;
}

function AdminQuickLink({ to, icon: Icon, title, text }: { to: string; icon: typeof CalendarDays; title: string; text: string }) {
  return <Link to={to}><Card className="flex gap-4 transition hover:-translate-y-0.5 hover:border-forest/20"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mint text-forest"><Icon size={20} /></span><span><span className="font-semibold">{title}</span><span className="mt-1 block text-sm leading-6 text-muted">{text}</span></span><ArrowRight className="ml-auto mt-1 shrink-0 text-muted" size={18} /></Card></Link>;
}

function BookingRow({ booking }: { booking: Booking }) {
  return <Link to={`/app/bookings/${booking.id}`} className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 transition last:border-0 hover:bg-canvas sm:px-6"><div><p className="text-sm font-semibold text-ink">{booking.patientName} <span className="font-normal text-muted">· {booking.hospitalName}</span></p><p className="mt-1 text-xs text-muted">{dateTime(booking.appointmentDate, booking.appointmentTime)} · {booking.bookingReference}</p></div><div className="flex items-center gap-3"><StatusPill status={booking.bookingStatus} /><span className="hidden text-sm font-semibold text-ink sm:inline">{money(booking.totalAmount)}</span></div></Link>;
}

export function BookingsPage() {
  const { user } = useAuth();
  const result = useQuery({ queryKey: queryKeys.bookings, queryFn: async () => (await bookingService.list()).data });
  if (result.isLoading) return <LoadingState />;
  if (result.isError) return <InlineError>{errorMessage(result.error)}</InlineError>;
  const rows = result.data?.content || [];
  return <>
    <PageTitle eyebrow={user?.role === "ADMIN" ? "Operations" : "Care planning"} title={user?.role === "ADMIN" ? "All bookings" : "Your bookings"} description={user?.role === "ADMIN" ? "Bookings visible to the admin account, with backend-supported operational controls." : "Appointment plans and their latest booking status."} action={user?.role === "FAMILY" ? <Link to="/app/bookings/new"><Button><Plus size={17} /> New booking</Button></Link> : undefined} />
    <Card className="overflow-hidden p-0">
      {rows.length ? rows.map((booking) => <BookingRow key={booking.id} booking={booking} />) : <EmptyState icon={CalendarDays} title="No bookings yet" description="When you create a booking, it will appear here with its current status." action={user?.role === "FAMILY" ? <Link to="/app/bookings/new"><Button>Plan a visit</Button></Link> : undefined} />}
    </Card>
    {(result.data?.totalPages || 0) > 1 && <p className="mt-4 text-center text-xs text-muted">Showing the first 20 results. Additional pages are available from the booking service.</p>}
  </>;
}

export function NewBookingPage() {
  const navigate = useNavigate();
  const durations = useQuery({ queryKey: ["durations"], queryFn: async () => (await bookingService.durations()).data });
  const [coords, setCoords] = useState({ latitude: "", longitude: "" });
  const [estimating, setEstimating] = useState(false);
  const [companions, setCompanions] = useState<Awaited<ReturnType<typeof userService.searchCompanions>>["data"]>([]);
  const [estimate, setEstimate] = useState<Awaited<ReturnType<typeof bookingService.estimate>>["data"] | null>(null);
  const [formData, setFormData] = useState<BookingFields | null>(null);
  const form = useForm<BookingInput, unknown, BookingForm>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { companionId: "", durationMinutes: 0, travelPlan: "PLAN_1", hospitalName: "", hospitalAddress: "", patientName: "", appointmentDate: "", appointmentTime: "", patientHomeAddress: "", patientContactNumber: "", patientAge: undefined },
  });
  const search = useMutation({
    mutationFn: async () => {
      const latitude = Number(coords.latitude), longitude = Number(coords.longitude);
      if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) throw new Error("Enter valid latitude and longitude.");
      return (await userService.searchCompanions(latitude, longitude)).data;
    },
    onSuccess: (data) => { setCompanions(data); toast.success(`${data.length} nearby verified companion${data.length === 1 ? "" : "s"} found.`); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const getLocation = () => {
    if (!navigator.geolocation) { toast.error("Location is not available in this browser."); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords: point }) => setCoords({ latitude: point.latitude.toFixed(6), longitude: point.longitude.toFixed(6) }),
      () => toast.error("Location permission was not granted. You can enter coordinates instead."),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };
  const create = useMutation({
    mutationFn: async () => {
      if (!formData || !estimate) throw new Error("Request an estimate before creating the booking.");
      return (await bookingService.create(formData)).data;
    },
    onSuccess: (booking) => {
      toast.success("Booking created. Payment checkout is being prepared.");
      navigate(`/app/bookings/${booking.id}`);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const getFields = (data: BookingForm): BookingFields => ({
    companionId: data.companionId,
    durationMinutes: data.durationMinutes,
    travelPlan: data.travelPlan,
    hospitalName: data.hospitalName.trim(),
    hospitalAddress: data.hospitalAddress.trim(),
    patientName: data.patientName.trim(),
    appointmentDate: data.appointmentDate,
    appointmentTime: data.appointmentTime,
    patientHomeAddress: data.patientHomeAddress?.trim() || undefined,
    patientContactNumber: data.patientContactNumber?.trim() || undefined,
    patientAge: data.patientAge && Number.isFinite(data.patientAge) ? data.patientAge : undefined,
  });
  const requestEstimate = form.handleSubmit(async (values) => {
    const data = getFields(values);
    setFormData(data);
    setEstimating(true);
    try {
      const response = await bookingService.estimate(data);
      setEstimate(response.data);
      toast.success("Your estimate is ready.");
    } catch (error) { setEstimate(null); toast.error(errorMessage(error)); }
    finally { setEstimating(false); }
  });
  const travelPlan = form.watch("travelPlan") as TravelPlan;

  if (durations.isLoading) return <LoadingState />;
  return <>
    <PageTitle eyebrow="Family care" title="Plan a hospital visit" description="Choose a nearby verified companion, share appointment details and review the backend estimate before creating your booking." />
    <div className="grid items-start gap-6 xl:grid-cols-[1.2fr_.8fr]">
      <form onSubmit={requestEstimate} className="space-y-5">
        <Card><h2 className="mb-1 font-semibold">1. Find a companion</h2><p className="mb-4 text-sm text-muted">Search returns verified companions within 8 km of the location. The service does not provide a built-in address-to-coordinate search.</p>
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><Field label="Latitude" type="number" step="any" value={coords.latitude} onChange={(event) => setCoords({ ...coords, latitude: event.target.value })} placeholder="17.4065" /><Field label="Longitude" type="number" step="any" value={coords.longitude} onChange={(event) => setCoords({ ...coords, longitude: event.target.value })} placeholder="78.5572" /><Button type="button" className="self-end" variant="secondary" onClick={getLocation}><LocateFixed size={16} />Use my location</Button></div>
          <Button type="button" className="mt-3" variant="secondary" busy={search.isPending} onClick={() => search.mutate()}>Search nearby companions</Button>
          {search.isError && <p className="mt-3 text-sm text-rose-700">{errorMessage(search.error)}</p>}
          {companions.length > 0 && <div className="mt-4 grid gap-2 sm:grid-cols-2">{companions.map((companion) => <button key={companion.id} type="button" onClick={() => { form.setValue("companionId", companion.id, { shouldValidate: true }); setEstimate(null); }} className={`rounded-xl border p-4 text-left transition ${form.watch("companionId") === companion.id ? "border-forest bg-mint/60" : "border-line hover:border-forest/40"}`}><span className="flex items-center justify-between gap-3"><span className="font-semibold">{companion.fullName}</span>{form.watch("companionId") === companion.id && <Check size={17} className="text-forest" />}</span><span className="mt-1 block text-xs text-muted">{titleCase(companion.service)} · {companion.distanceKm} km away</span></button>)}</div>}
          {search.isSuccess && !companions.length && <p className="mt-4 rounded-lg bg-canvas p-3 text-sm text-muted">No verified companions are available within the search radius.</p>}
          {form.formState.errors.companionId && <p className="mt-2 text-xs text-rose-600">{form.formState.errors.companionId.message}</p>}
        </Card>
        <Card><h2 className="mb-4 font-semibold">2. Appointment details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Patient name" {...form.register("patientName")} error={form.formState.errors.patientName?.message} />
            <SelectField label="Service duration" {...form.register("durationMinutes")} error={form.formState.errors.durationMinutes?.message}><option value={0}>Select an available duration</option>{durations.data?.map((item) => <option key={item.durationMinutes} value={item.durationMinutes}>{item.durationMinutes} minutes · {money(item.serviceAmount)}</option>)}</SelectField>
            <Field label="Hospital / clinic name" {...form.register("hospitalName")} error={form.formState.errors.hospitalName?.message} />
            <Field label="Appointment date" type="date" min={new Date().toISOString().slice(0, 10)} {...form.register("appointmentDate")} error={form.formState.errors.appointmentDate?.message} />
            <Field label="Appointment time" type="time" {...form.register("appointmentTime")} error={form.formState.errors.appointmentTime?.message} />
            <Field label="Patient contact (optional)" type="tel" {...form.register("patientContactNumber")} />
            <Field label="Patient age (optional)" type="number" min="1" {...form.register("patientAge")} error={form.formState.errors.patientAge?.message} />
            <SelectField label="Travel plan" {...form.register("travelPlan")}><option value="PLAN_1">Plan 1 · Companion to home and return</option><option value="PLAN_2">Plan 2 · Companion to hospital and return</option><option value="PLAN_3">Plan 3 · Home pickup and hospital return</option></SelectField>
            <div className="sm:col-span-2"><Field label="Hospital address" {...form.register("hospitalAddress")} error={form.formState.errors.hospitalAddress?.message} /></div>
            {(travelPlan === "PLAN_1" || travelPlan === "PLAN_3") && <div className="sm:col-span-2"><Field label="Patient home address" {...form.register("patientHomeAddress")} error={form.formState.errors.patientHomeAddress?.message} /></div>}
          </div>
          <p className="mt-4 text-xs leading-5 text-muted">Travel plan legs follow backend rules; travel between the patient’s home and hospital may be separate and is not included in the companion travel quote.</p>
        </Card>
        <Button type="submit" busy={estimating}>Calculate estimate <CircleDollarSign size={17} /></Button>
      </form>
      <div className="xl:sticky xl:top-24">
        <Card className="overflow-hidden p-0">
          <div className="bg-[#eff8f4] p-5"><p className="text-xs font-bold uppercase tracking-[.15em] text-forest">Booking estimate</p><h2 className="mt-2 text-xl font-semibold">A clear view of your plan</h2></div>
          {estimate ? <div className="p-5">
            <div className="space-y-3">{estimate.travelLegs.map((leg, index) => <div key={`${leg.leg}-${index}`} className="flex items-start justify-between gap-3 text-sm"><div><p className="font-medium text-ink">{titleCase(leg.leg)}</p><p className="mt-1 text-xs text-muted">{leg.from} → {leg.to} · {leg.distanceKm} km</p></div><span className="font-semibold">{money(leg.totalFare)}</span></div>)}</div>
            <div className="mt-5 space-y-3 border-t border-line pt-4 text-sm"><PriceLine label="Service" value={estimate.serviceAmount} /><PriceLine label="Companion travel" value={estimate.travelAmount} /><div className="flex justify-between border-t border-line pt-3 text-base font-bold"><span>Total</span><span>{money(estimate.totalAmount)}</span></div></div>
            <Button type="button" className="mt-5 w-full" busy={create.isPending} onClick={() => create.mutate()}>Create booking <ArrowRight size={16} /></Button>
            <p className="mt-3 text-center text-xs leading-5 text-muted">This creates an appointment with status Awaiting payment. Razorpay checkout follows.</p>
                  <p className="mt-2 text-center text-xs leading-5 text-muted">The booking service recalculates the total when the booking is created; its saved total is authoritative.</p>
          </div> : <div className="p-6"><p className="text-sm leading-6 text-muted">The booking service supplies the active durations, fare calculations, route distances and total. Nothing is estimated or stored in this page.</p>{durations.isError && <p className="mt-4 text-sm text-rose-700">{errorMessage(durations.error)}</p>}</div>}
        </Card>
      </div>
    </div>
  </>;
}

function PriceLine({ label, value }: { label: string; value: number }) {
  return <div className="flex justify-between text-muted"><span>{label}</span><span className="font-medium text-ink">{money(value)}</span></div>;
}

declare global {
  interface Window {
    Razorpay?: new (options: {
      key: string;
      amount: number;
      currency: string;
      name: string;
      description: string;
      order_id: string;
      theme: { color: string };
      handler: (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => void | Promise<void>;
      modal?: { ondismiss?: () => void };
    }) => {
      open: () => void;
      on: (event: "payment.failed", handler: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-razorpay-checkout="true"]');
    const script = existing || document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpayCheckout = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Razorpay Checkout could not be loaded."));
    if (!existing) document.body.appendChild(script);
  });
}

export function BookingDetailPage() {
  const { bookingId = "" } = useParams();
  const queryClient = useQueryClient();
  const [verified, setVerified] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const bookingQuery = useQuery({ queryKey: queryKeys.detail(bookingId), queryFn: async () => (await bookingService.get(bookingId)).data, enabled: Boolean(bookingId) });
  const checkout = useMutation({
    mutationFn: async () => (await paymentService.checkout(bookingId)).data,
    retry: 4,
    retryDelay: (attempt) => Math.min(800 * (2 ** attempt), 4000),
  });
  const cancel = useMutation({
    mutationFn: async () => (await bookingService.cancel(bookingId)).data,
    onSuccess: async () => { toast.success("Booking cancelled."); await queryClient.invalidateQueries({ queryKey: queryKeys.detail(bookingId) }); await queryClient.invalidateQueries({ queryKey: queryKeys.bookings }); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const status = useMutation({
    mutationFn: async (value: BookingStatus) => (await bookingService.updateStatus(bookingId, value)).data,
    onSuccess: async () => { toast.success("Booking status updated."); await queryClient.invalidateQueries({ queryKey: queryKeys.detail(bookingId) }); await queryClient.invalidateQueries({ queryKey: queryKeys.bookings }); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const quotation = useMutation({
    mutationFn: async (value: { amount: number; state: "PENDING" | "QUOTED" | "CONFIRMED" }) => (await bookingService.updateTravelQuote(bookingId, value.amount, value.state)).data,
    onSuccess: async () => { toast.success("Travel quote updated."); await queryClient.invalidateQueries({ queryKey: queryKeys.detail(bookingId) }); await queryClient.invalidateQueries({ queryKey: queryKeys.bookings }); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const booking = bookingQuery.data;
  const { user } = useAuth();

  const startCheckout = async () => {
    if (checkingOut) return;
    setCheckingOut(true);
    try {
      const details: Checkout = await checkout.mutateAsync();
      if (details.paymentStatus === "PAID") { setVerified(true); setCheckingOut(false); toast.success("The backend confirms this payment is already paid."); return; }
      await loadRazorpay();
      if (!window.Razorpay) throw new Error("Razorpay Checkout did not initialize.");
      const razorpay = new window.Razorpay({
        key: details.razorpayKeyId,
        amount: details.amountPaise,
        currency: details.currency,
        name: "StartoCare",
        description: `Booking ${booking?.bookingReference || bookingId}`,
        order_id: details.razorpayOrderId,
        theme: { color: "#176b57" },
        handler: async (response) => {
          try {
            const result = await paymentService.verify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setVerified(result.data.paymentStatus === "PAID");
            toast.success(result.data.paymentStatus === "PAID" ? "Payment verified by StartoCare." : "Payment status returned by the payment service.");
            await queryClient.invalidateQueries({ queryKey: queryKeys.detail(bookingId) });
            await queryClient.invalidateQueries({ queryKey: queryKeys.bookings });
          } catch (error) { toast.error(errorMessage(error)); }
          finally { setCheckingOut(false); }
        },
          modal: { ondismiss: () => { setCheckingOut(false); toast("Checkout was closed. No payment confirmation was received."); } },
      });
        razorpay.on("payment.failed", (response) => {
          setCheckingOut(false);
          toast.error(response.error?.description || "Payment was not completed. No successful payment was recorded.");
        });
      razorpay.open();
    } catch (error) {
        setCheckingOut(false);
        toast.error(errorMessage(error));
    }
  };

  if (bookingQuery.isLoading) return <LoadingState />;
  if (bookingQuery.isError) return <><PageTitle title="Booking details" /><InlineError>{errorMessage(bookingQuery.error)}</InlineError></>;
  if (!booking) return null;

  const adminNext: Partial<Record<BookingStatus, BookingStatus[]>> = {
    PENDING: ["CANCELLED"],
    CONFIRMED: ["COMPANION_ASSIGNED", "CANCELLED"],
    COMPANION_ASSIGNED: ["IN_PROGRESS", "CANCELLED"],
    IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  };
  const canFamilyCancel = user?.role === "FAMILY" && ["PENDING", "CONFIRMED", "COMPANION_ASSIGNED"].includes(booking.bookingStatus);
  const canAdminEditQuote = user?.role === "ADMIN" && !["CANCELLED", "COMPLETED"].includes(booking.bookingStatus);

  return <>
    <PageTitle eyebrow={`Booking ${booking.bookingReference}`} title={booking.patientName} description={`${booking.hospitalName} · ${dateTime(booking.appointmentDate, booking.appointmentTime)}`} action={<StatusPill status={booking.bookingStatus} />} />
    <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_.8fr]">
      <div className="space-y-5">
        <Card><h2 className="font-semibold">Appointment details</h2><dl className="mt-4 grid gap-4 sm:grid-cols-2">{[
          ["Patient", booking.patientName], ["Hospital", booking.hospitalName], ["Hospital address", booking.hospitalAddress], ["Home address", booking.patientHomeAddress || "Not required"], ["Appointment", dateTime(booking.appointmentDate, booking.appointmentTime)], ["Service duration", `${booking.durationMinutes} minutes`], ["Travel plan", titleCase(booking.travelPlan)], ["Reference", booking.bookingReference],
        ].map(([label, value]) => <div key={label}><dt className="text-xs text-muted">{label}</dt><dd className="mt-1 text-sm font-medium text-ink">{value}</dd></div>)}</dl></Card>
        <Card><h2 className="font-semibold">Price breakdown</h2><div className="mt-4 space-y-3"><PriceLine label="Service amount" value={booking.serviceAmount} /><PriceLine label="Companion travel" value={booking.travelAmount} /><div className="flex justify-between border-t border-line pt-3 font-bold"><span>Total</span><span>{money(booking.totalAmount)}</span></div></div><div className="mt-5 space-y-3">{booking.travelLegs.map((leg, index) => <div key={`${leg.leg}-${index}`} className="rounded-xl bg-canvas p-3 text-xs"><p className="font-semibold text-ink">{titleCase(leg.leg)}</p><p className="mt-1 text-muted">{leg.from} → {leg.to} · {leg.distanceKm} km · {money(leg.totalFare)}</p></div>)}</div></Card>
        {user?.role === "ADMIN" && <AdminBookingControls booking={booking} available={adminNext[booking.bookingStatus] || []} onStatus={(value) => status.mutate(value)} onQuote={(value) => quotation.mutate(value)} busy={status.isPending || quotation.isPending} canEdit={canAdminEditQuote} />}
      </div>
      <div className="space-y-5">
        <Card className="bg-[#eff8f4]">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-forest">{booking.bookingStatus === "AWAITING_PAYMENT" ? <CircleDollarSign size={20} /> : <BadgeCheck size={20} />}</span>
          <h2 className="mt-4 text-lg font-semibold">{booking.bookingStatus === "AWAITING_PAYMENT" ? "Complete your payment" : "Booking status"}</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{booking.bookingStatus === "AWAITING_PAYMENT" ? "Checkout order creation is handled by the payment service. Payment is confirmed only after backend verification." : `Your booking is currently ${titleCase(booking.bookingStatus)}.`}</p>
          {booking.bookingStatus === "AWAITING_PAYMENT" && user?.role === "FAMILY" && !verified && <Button className="mt-5 w-full" busy={checkout.isPending || checkingOut} onClick={startCheckout}>Continue to secure checkout <ArrowRight size={16} /></Button>}
          {verified && <p className="mt-4 flex items-center gap-2 text-sm font-medium text-forest"><Check size={17} />Payment confirmation received from backend.</p>}
          {verified && booking.bookingStatus === "AWAITING_PAYMENT" && <p className="mt-2 text-xs leading-5 text-muted">The booking service will update its status after processing the verified payment event.</p>}
          <Button className="mt-3 w-full" variant="quiet" onClick={() => bookingQuery.refetch()}><RefreshCw size={15} />Refresh booking status</Button>
          {canFamilyCancel && <Button className="mt-2 w-full" variant="danger" busy={cancel.isPending} onClick={() => { if (window.confirm("Cancel this booking?")) cancel.mutate(); }}>Cancel booking</Button>}
        </Card>
        <Card><h3 className="font-semibold">What happens next?</h3><div className="mt-4 space-y-4">{[
          ["Payment", "Your payment is confirmed by the payment service, not by the checkout window."],
          ["Companion response", "After payment, the selected companion can accept or decline the request."],
          ["Updates", "The current notification service has no in-app inbox; check this booking for its latest backend status."],
        ].map(([title, text], index) => <div key={title} className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-forest">{index + 1}</span><div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-5 text-muted">{text}</p></div></div>)}</div></Card>
      </div>
    </div>
  </>;
}

function AdminBookingControls({ booking, available, onStatus, onQuote, busy, canEdit }: {
  booking: Booking; available: BookingStatus[]; onStatus: (value: BookingStatus) => void;
  onQuote: (value: { amount: number; state: "PENDING" | "QUOTED" | "CONFIRMED" }) => void;
  busy: boolean; canEdit: boolean;
}) {
  const [amount, setAmount] = useState(String(booking.travelAmount));
  const [state, setState] = useState<"PENDING" | "QUOTED" | "CONFIRMED">(booking.travelQuoteStatus);
  return <Card><h2 className="font-semibold">Admin operations</h2>
    {available.length > 0 && <div className="mt-4"><SelectField label="Advance booking status" value="" onChange={(event) => { if (event.target.value) onStatus(event.target.value as BookingStatus); }}><option value="">Select an allowed next state</option>{available.map((next) => <option key={next} value={next}>{titleCase(next)}</option>)}</SelectField><p className="mt-2 text-xs text-muted">The backend enforces the valid booking state transitions.</p></div>}
    {canEdit && <form className="mt-5 space-y-3" onSubmit={(event) => { event.preventDefault(); const parsed = Number(amount); if (!Number.isFinite(parsed) || parsed < 0) { toast.error("Enter a non-negative travel amount."); return; } onQuote({ amount: parsed, state }); }}>
      <Field label="Travel amount (INR)" type="number" min="0" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} />
      <SelectField label="Travel quote state" value={state} onChange={(event) => setState(event.target.value as typeof state)}><option value="PENDING">Pending</option><option value="QUOTED">Quoted</option><option value="CONFIRMED">Confirmed</option></SelectField>
      <Button type="submit" variant="secondary" busy={busy}>Save travel quote</Button>
    </form>}
  </Card>;
}

export function CompanionRequestsPage() {
  const queryClient = useQueryClient();
  const result = useQuery({ queryKey: queryKeys.requests, queryFn: async () => (await bookingService.companionRequests()).data });
  const respond = useMutation({
    mutationFn: async ({ id, decision }: { id: string; decision: "ACCEPTED" | "DECLINED" }) => (await bookingService.respond(id, decision)).data,
    onSuccess: async (_booking, variables) => { toast.success(variables.decision === "ACCEPTED" ? "Booking accepted." : "Booking declined."); await queryClient.invalidateQueries({ queryKey: queryKeys.requests }); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  if (result.isLoading) return <LoadingState />;
  if (result.isError) return <InlineError>{errorMessage(result.error)}</InlineError>;
  const rows = result.data?.content || [];
  return <>
    <PageTitle eyebrow="Companion workspace" title="Booking requests" description="Review requests assigned to you. You can accept or decline while a booking is pending." />
    <Card className="overflow-hidden p-0">{rows.length ? rows.map((booking) => <div key={booking.id} className="border-b border-line p-5 last:border-0 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-semibold">{booking.patientName} <span className="font-normal text-muted">· {booking.hospitalName}</span></p><p className="mt-1 text-xs text-muted">{dateTime(booking.appointmentDate, booking.appointmentTime)} · {booking.durationMinutes} minutes · {booking.bookingReference}</p></div><StatusPill status={booking.bookingStatus} /></div>
      <p className="mt-3 text-sm text-muted">{booking.hospitalAddress}</p><p className="mt-2 text-sm font-semibold text-ink">{money(booking.totalAmount)} <span className="font-normal text-muted">estimated total</span></p>
      <div className="mt-4 flex gap-2"><Button busy={respond.isPending} onClick={() => respond.mutate({ id: booking.id, decision: "ACCEPTED" })}><Check size={16} />Accept</Button><Button variant="danger" disabled={respond.isPending} onClick={() => { if (window.confirm("Decline this booking request?")) respond.mutate({ id: booking.id, decision: "DECLINED" }); }}><X size={16} />Decline</Button></div>
    </div>) : <EmptyState icon={CalendarDays} title="No open requests" description="New paid requests assigned to your companion account will appear here." />}</Card>
  </>;
}

const profileSchema = z.object({
  fullName: z.string().trim().min(1, "Enter your name").max(120),
  phoneNumber: z.union([z.literal(""), z.string().regex(/^\+91[6-9]\d{9}$/, "Use an Indian mobile number in +91 format")]),
});
const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword: z.string().min(12).max(72).regex(/[a-z]/).regex(/[A-Z]/).regex(/\d/).regex(/[^\da-zA-Z\s]/),
  confirmPassword: z.string(),
}).refine((value) => value.newPassword === value.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });

export function ProfilePage() {
  const { user, refreshProfile, logout } = useAuth();
  const navigate = useNavigate();
  const result = useProfile();
  const [saving, setSaving] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const profileForm = useForm<z.infer<typeof profileSchema>>({ resolver: zodResolver(profileSchema), values: { fullName: result.data?.fullName || user?.fullName || "", phoneNumber: result.data?.phoneNumber || user?.phoneNumber || "" } });
  const passwordForm = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) });
  const saveProfile = profileForm.handleSubmit(async (data) => {
    setSaving(true);
    try {
      await userService.updateProfile({ fullName: data.fullName, ...(data.phoneNumber.trim() ? { phoneNumber: data.phoneNumber.trim() } : {}) });
      await refreshProfile(); await result.refetch(); toast.success("Profile updated.");
    }
    catch (error) { toast.error(errorMessage(error)); }
    finally { setSaving(false); }
  });
  const changePassword = passwordForm.handleSubmit(async (data) => {
    setPasswordBusy(true);
    try {
      await userService.changePassword(data.currentPassword, data.newPassword);
      logout();
      toast.success("Password changed. Please sign in again.");
      navigate("/login", { replace: true });
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setPasswordBusy(false); }
  });
  return <>
    <PageTitle eyebrow="Account" title="Your profile" description="Keep the contact details for your StartoCare account up to date." />
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_.85fr]">
      <Card><div className="flex items-center gap-3 border-b border-line pb-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-mint text-forest"><UserRound size={20} /></span><div><h2 className="font-semibold">Personal details</h2><p className="text-xs text-muted">Updates are saved to your user-service profile.</p></div></div>
        <form onSubmit={saveProfile} className="mt-5 space-y-4"><Field label="Full name" autoComplete="name" {...profileForm.register("fullName")} error={profileForm.formState.errors.fullName?.message} /><Field label="Email address" type="email" value={result.data?.email || user?.email || ""} readOnly /><Field label="Mobile number" type="tel" placeholder="+919876543210" {...profileForm.register("phoneNumber")} error={profileForm.formState.errors.phoneNumber?.message} /><Button type="submit" busy={saving}>Save profile</Button></form>
      </Card>
      <Card><div className="flex items-center gap-3 border-b border-line pb-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-mint text-forest"><ShieldCheck size={20} /></span><div><h2 className="font-semibold">Account access</h2><p className="text-xs text-muted">Your role and verification are managed by the backend.</p></div></div>
        <div className="mt-5 flex items-center justify-between"><span className="text-sm text-muted">Role</span><span className="text-sm font-semibold">{titleCase(user?.role || "")}</span></div>
        {user?.role === "COMPANION" && <div className="mt-4 flex items-center justify-between"><span className="text-sm text-muted">Verification</span><StatusPill status={user.companionVerificationStatus} /></div>}
        <form onSubmit={changePassword} className="mt-6 space-y-4 border-t border-line pt-5"><h3 className="font-semibold">Change password</h3><Field label="Current password" type="password" autoComplete="current-password" {...passwordForm.register("currentPassword")} error={passwordForm.formState.errors.currentPassword?.message} /><Field label="New password" type="password" autoComplete="new-password" {...passwordForm.register("newPassword")} error={passwordForm.formState.errors.newPassword?.message ? "Use 12–72 characters with uppercase, lowercase, a number and a symbol." : undefined} /><Field label="Confirm new password" type="password" {...passwordForm.register("confirmPassword")} error={passwordForm.formState.errors.confirmPassword?.message} /><Button type="submit" variant="secondary" busy={passwordBusy}>Change password</Button></form>
      </Card>
    </div>
  </>;
}

const companionLocationSchema = z.object({
  serviceLocationAddress: z.string().trim().min(1, "Enter the service base address").max(500),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
});

export function CompanionSetupPage() {
  const { user, refreshProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const locationForm = useForm<z.input<typeof companionLocationSchema>, unknown, z.output<typeof companionLocationSchema>>({ resolver: zodResolver(companionLocationSchema), defaultValues: { serviceLocationAddress: "", latitude: 0, longitude: 0 } });
  const useLocation = () => {
    if (!navigator.geolocation) { toast.error("Location is unavailable in this browser."); return; }
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      locationForm.setValue("latitude", Number(coords.latitude.toFixed(6)));
      locationForm.setValue("longitude", Number(coords.longitude.toFixed(6)));
      toast.success("Coordinates filled from your device.");
    }, () => toast.error("Location permission was not granted."), { enableHighAccuracy: true, timeout: 10_000 });
  };
  const submit = locationForm.handleSubmit(async (data) => {
    setBusy(true);
    try {
      if (user?.companionVerificationStatus === "NOT_APPLICABLE") await userService.applyCompanion(data);
      else await userService.updateCompanionLocation(data);
      await refreshProfile();
      toast.success("Service location saved. Verification status is updated by the backend.");
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setBusy(false); }
  });
  return <>
    <PageTitle eyebrow="Companion workspace" title="Service location" description="Set the address and coordinates where you start companion journeys. Location changes reset a verified profile to pending review." />
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_.8fr]">
      <Card><div className="flex items-center justify-between gap-4"><div><h2 className="font-semibold">Your service base</h2><p className="mt-1 text-sm text-muted">The address is used by the booking service to calculate companion travel legs.</p></div><StatusPill status={user?.companionVerificationStatus || "PENDING"} /></div>
        <form onSubmit={submit} className="mt-5 space-y-4"><Field label="Service base address" {...locationForm.register("serviceLocationAddress")} error={locationForm.formState.errors.serviceLocationAddress?.message} /><div className="grid gap-4 sm:grid-cols-2"><Field label="Latitude" type="number" step="any" {...locationForm.register("latitude")} error={locationForm.formState.errors.latitude?.message} /><Field label="Longitude" type="number" step="any" {...locationForm.register("longitude")} error={locationForm.formState.errors.longitude?.message} /></div><Button type="button" variant="secondary" onClick={useLocation}><LocateFixed size={16} />Use my device location</Button><div><Button type="submit" busy={busy}>Save service location</Button></div></form>
      </Card>
      <Card className="bg-[#eff8f4]"><MapPin className="text-forest" size={22} /><h3 className="mt-4 font-semibold">What to expect</h3><ul className="mt-3 space-y-3 text-sm leading-6 text-muted"><li>• An administrator must verify a new companion profile before family users can find it.</li><li>• Changing a previously verified service location requires verification again.</li><li>• You can update your profile and contact number from the profile page.</li></ul></Card>
    </div>
  </>;
}

export function AdminCompanionsPage() {
  const queryClient = useQueryClient();
  const result = useQuery({ queryKey: ["pending-companions"], queryFn: async () => (await userService.pendingCompanions()).data });
  const verify = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "VERIFIED" | "REJECTED" }) => (await userService.verifyCompanion(id, status)).data,
    onSuccess: async (_value, variables) => { toast.success(`Companion ${variables.status.toLowerCase()}.`); await queryClient.invalidateQueries({ queryKey: ["pending-companions"] }); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  if (result.isLoading) return <LoadingState />;
  if (result.isError) return <InlineError>{errorMessage(result.error)}</InlineError>;
  const rows = result.data || [];
  return <>
    <PageTitle eyebrow="Admin workspace" title="Companion verification" description="Review service base details and approve or reject pending companion applications." />
    <Card className="overflow-hidden p-0">{rows.length ? rows.map((application) => <div key={application.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-line p-5 last:border-0 sm:p-6">
      <div><p className="font-semibold text-ink">{application.fullName}</p><p className="mt-1 text-sm text-muted">{application.serviceLocationAddress}</p><p className="mt-1 text-xs text-muted">{application.latitude}, {application.longitude}</p></div><div className="flex gap-2"><Button variant="secondary" busy={verify.isPending} onClick={() => verify.mutate({ id: application.id, status: "VERIFIED" })}><Check size={16} />Verify</Button><Button variant="danger" disabled={verify.isPending} onClick={() => { if (window.confirm(`Reject ${application.fullName}’s application?`)) verify.mutate({ id: application.id, status: "REJECTED" }); }}><X size={16} />Reject</Button></div>
    </div>) : <EmptyState icon={BadgeCheck} title="No applications waiting" description="Pending companion applications will appear here." />}</Card>
  </>;
}

const pricingRate = z.string().regex(/^\d+(\.\d{1,2})?$/, "Enter an amount with up to two decimal places").transform(Number).pipe(z.number().min(0).max(99_999_999.99));
const pricingSchema = z.object({
  baseFarePerLeg: pricingRate,
  ratePerKm: pricingRate,
});

export function AdminPricingPage() {
  const result = useQuery({ queryKey: ["travel-pricing"], queryFn: async () => (await bookingService.pricing()).data });
  const form = useForm<z.input<typeof pricingSchema>, unknown, z.output<typeof pricingSchema>>({
    resolver: zodResolver(pricingSchema),
    values: {
      baseFarePerLeg: result.data?.baseFarePerLeg != null ? String(result.data.baseFarePerLeg) : "",
      ratePerKm: result.data?.ratePerKm != null ? String(result.data.ratePerKm) : "",
    },
  });
  const save = useMutation({
    mutationFn: async (values: z.infer<typeof pricingSchema>) => (await bookingService.savePricing(values.baseFarePerLeg, values.ratePerKm)).data,
    onSuccess: () => { toast.success("Travel pricing configuration saved."); result.refetch(); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  if (result.isLoading) return <LoadingState />;
  if (result.isError) return <InlineError>{errorMessage(result.error)}</InlineError>;
  return <>
    <PageTitle eyebrow="Admin workspace" title="Travel pricing" description="Configure the backend rates used in booking estimates. No frontend pricing defaults are used for customer totals." />
    {!result.data?.configured && <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Travel pricing is not configured. Booking estimates will remain unavailable until valid rates are saved.</div>}
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_.8fr]">
      <Card><div className="flex items-center justify-between"><h2 className="font-semibold">Fare configuration</h2><span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-forest">{result.data?.currency || "INR"}</span></div><p className="mt-2 text-sm leading-6 text-muted">The booking service computes each route leg as base fare + route kilometers × rate per km. The actual totals are calculated and rounded by the backend.</p>
        <form onSubmit={form.handleSubmit((values) => save.mutate(values))} className="mt-5 space-y-4"><Field label="Base fare per leg (INR)" type="number" min="0" step="0.01" {...form.register("baseFarePerLeg")} error={form.formState.errors.baseFarePerLeg?.message} /><Field label="Rate per kilometer (INR)" type="number" min="0" step="0.01" {...form.register("ratePerKm")} error={form.formState.errors.ratePerKm?.message} /><Button type="submit" busy={save.isPending}>Save pricing</Button></form>
      </Card>
      <Card className="bg-[#eff8f4]"><CircleDollarSign className="text-forest" size={23} /><h3 className="mt-4 font-semibold">Current service rates</h3><div className="mt-4 space-y-3"><PriceLine label="Base fare per leg" value={result.data?.baseFarePerLeg ?? 0} /><PriceLine label="Rate per kilometer" value={result.data?.ratePerKm ?? 0} /></div><p className="mt-4 text-xs leading-5 text-muted">This change affects future booking estimates. Existing booking totals are managed separately.</p></Card>
    </div>
  </>;
}
