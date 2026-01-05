"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import toast from "react-hot-toast"
import { Calendar, Clock, Trash2 } from "lucide-react"
import { formatDate, formatTime, generateTimeSlots } from "@/lib/utils"

interface Booking {
  id: string
  startTime: string
  endTime: string
  status: string
  roomId?: string
  room: {
    id: string
    name: string
  }
}

interface Settings {
  slotDuration: number
  restTimeBefore: number
  restTimeAfter: number
  enabledDays: number[]
  businessHoursStart: string
  businessHoursEnd: string
  maxAdvanceBooking: number
  minAdvanceBooking: number
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [rooms, setRooms] = useState<any[]>([])
  const [settings, setSettings] = useState<Settings | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    roomId: "",
    date: new Date().toISOString().slice(0, 10),
    startTime: "",
    endTime: "",
  })
  const [selectedSlot, setSelectedSlot] = useState<string>("")

  useEffect(() => {
    fetchBookings()
    fetchRooms()
    fetchSettings()
  }, [])

  async function fetchBookings() {
    try {
      const res = await fetch("/api/bookings")
      if (res.ok) {
        const data = await res.json()
        setBookings(data)
      }
    } catch (error) {
      toast.error("Failed to load bookings")
    }
  }

  async function fetchRooms() {
    try {
      const res = await fetch("/api/rooms")
      if (res.ok) {
        const data = await res.json()
        setRooms(data)
        // If only one room, preselect it to streamline booking
        if (data.length === 1 && !formData.roomId) {
          setFormData((prev) => ({ ...prev, roomId: data[0].id }))
        }
      }
    } catch (error) {
      toast.error("Failed to load rooms")
    }
  }

  async function fetchSettings() {
    try {
      const res = await fetch("/api/settings")
      if (res.ok) {
        const data = await res.json()
        setSettings(data)
      }
    } catch (error) {
      toast.error("Failed to load settings")
    }
  }

  async function handleBooking(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.roomId || !formData.date || !selectedSlot) {
      toast.error("Please fill all fields")
      return
    }

    setIsLoading(true)
    try {
      const slotDuration = settings?.slotDuration ?? 30
      const start = new Date(`${formData.date}T${selectedSlot}`)
      const end = new Date(start.getTime() + slotDuration * 60000)

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: formData.roomId,
          startTime: start.toISOString(),
          endTime: end.toISOString(),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        toast.error(data.error || "Booking failed")
      } else {
        toast.success("Booking created successfully!")
        setFormData({ roomId: "", date: new Date().toISOString().slice(0, 10), startTime: "", endTime: "" })
        setSelectedSlot("")
        fetchBookings()
      }
    } catch (error) {
      toast.error("An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  async function cancelBooking(id: string) {
    if (!confirm("Cancel this booking?")) return

    try {
      const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Booking cancelled")
        fetchBookings()
      } else {
        toast.error("Failed to cancel booking")
      }
    } catch (error) {
      toast.error("An error occurred")
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold mb-2">Dashboard</h2>
        <p className="text-gray-600">Welcome, {session?.user?.name || session?.user?.email}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Book an Appointment</CardTitle>
              <CardDescription>Select a room, date, and time slot</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleBooking} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="room">Room</Label>
                  <Select
                    id="room"
                    value={formData.roomId}
                    onChange={(e) =>
                      setFormData({ ...formData, roomId: e.target.value })
                    }
                    required
                  >
                    <option value="">Select a room</option>
                    {rooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <div className="grid grid-cols-5 gap-2">
                    {Array.from({ length: 7 }).map((_, idx) => {
                      const date = new Date()
                      date.setDate(date.getDate() + idx)
                      const isoDate = date.toISOString().slice(0, 10)
                      const dayLabel = date.toLocaleDateString("en-US", { weekday: "short" })
                      const dayNum = date.getDate()
                      const isSelected = formData.date === isoDate
                      const isEnabled = settings?.enabledDays?.includes(date.getDay()) ?? true
                      return (
                        <button
                          key={isoDate}
                          type="button"
                          onClick={() => setFormData({ ...formData, date: isoDate })}
                          disabled={!isEnabled}
                          className={`flex flex-col items-center rounded-md border px-2 py-2 text-sm transition ${
                            isSelected
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-white text-gray-800 hover:bg-gray-50"
                          } ${!isEnabled ? "opacity-40 cursor-not-allowed" : ""}`}
                        >
                          <span className="text-xs">{dayLabel}</span>
                          <span className="font-semibold">{dayNum}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Time Slots</Label>
                  <TimeSlotGrid
                    settings={settings}
                    selectedSlot={selectedSlot}
                    onSelect={setSelectedSlot}
                    date={formData.date}
                    roomId={formData.roomId}
                    bookings={bookings}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading || !selectedSlot}>
                  {isLoading ? "Booking..." : selectedSlot ? `Book ${selectedSlot}` : "Select a slot"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Your Bookings</CardTitle>
              <CardDescription>
                {bookings.length} upcoming booking{bookings.length !== 1 ? "s" : ""}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {bookings.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No bookings yet</p>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="border rounded-lg p-4 flex justify-between items-start"
                    >
                      <div className="space-y-1">
                        <p className="font-semibold">{booking.room.name}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(new Date(booking.startTime))}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatTime(new Date(booking.startTime))} -{" "}
                            {formatTime(new Date(booking.endTime))}
                          </div>
                        </div>
                        <p className="text-xs mt-2">
                          <span
                            className={`px-2 py-1 rounded ${
                              booking.status === "CONFIRMED"
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {booking.status}
                          </span>
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => cancelBooking(booking.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

interface TimeSlotGridProps {
  settings: Settings | null
  selectedSlot: string
  onSelect: (slot: string) => void
  date: string
  roomId: string
  bookings: Booking[]
}

function TimeSlotGrid({ settings, selectedSlot, onSelect, date, roomId, bookings }: TimeSlotGridProps) {
  if (!settings) {
    return <p className="text-sm text-gray-500">Loading slots...</p>
  }

  if (!roomId) {
    return <p className="text-sm text-gray-500">Select a room to view its available slots.</p>
  }

  const startHour = parseInt(settings.businessHoursStart.split(":")[0] || "9")
  const endHour = parseInt(settings.businessHoursEnd.split(":")[0] || "17")
  const slotDuration = settings.slotDuration || 30
  const slots = generateTimeSlots(startHour, endHour, slotDuration)
  const now = new Date()
  const isToday = date === new Date().toISOString().slice(0, 10)

  const bookingsForRoomAndDate = bookings.filter((b) => {
    const bRoomId = b.roomId || b.room?.id
    if (bRoomId !== roomId) return false
    const bDate = new Date(b.startTime)
    const iso = bDate.toISOString().slice(0, 10)
    return iso === date
  })

  const isSlotBooked = (slot: string) => {
    const slotStart = new Date(`${date}T${slot}`)
    const slotEnd = new Date(slotStart.getTime() + slotDuration * 60000)
    return bookingsForRoomAndDate.some((b) => {
      const bStart = new Date(b.startTime)
      const bEnd = new Date(b.endTime)
      return slotStart < bEnd && bStart < slotEnd
    })
  }

  const morning = slots.filter((s) => parseInt(s.split(":")[0]) < 12)
  const afternoon = slots.filter((s) => parseInt(s.split(":")[0]) >= 12)

  const SlotRow = ({ label, data }: { label: string; data: string[] }) => (
    <div className="space-y-2">
      <p className="text-xs uppercase text-gray-500">{label}</p>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {data.map((slot) => {
          const slotDateTime = new Date(`${date}T${slot}`)
          const isPast = isToday && slotDateTime <= now
          const isSelected = selectedSlot === slot
          const booked = isSlotBooked(slot)
          return (
            <button
              key={slot}
              type="button"
              disabled={isPast || booked}
              onClick={() => onSelect(slot)}
              className={`rounded-md border px-3 py-2 text-sm transition ${
                isSelected
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-800 hover:bg-gray-50"
              } ${isPast || booked ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              {slot} {booked ? "(Booked)" : ""}
            </button>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="space-y-4">
      <SlotRow label="Morning" data={morning} />
      <SlotRow label="Afternoon" data={afternoon} />
    </div>
  )
}
