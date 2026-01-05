"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import toast from "react-hot-toast"

interface Room {
  id: string
  name: string
  description: string | null
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

export default function SettingsPage() {
  const { data: session, status } = useSession()
  const [isLoading, setIsLoading] = useState(false)
  const [rooms, setRooms] = useState<Room[]>([])
  const [showRoomForm, setShowRoomForm] = useState(false)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)
  const [roomForm, setRoomForm] = useState({
    name: "",
    description: "",
  })
  
  const [formData, setFormData] = useState({
    slotDuration: 30,
    restTimeBefore: 0,
    restTimeAfter: 0,
    enabledDays: [1, 2, 3, 4, 5], // Mon-Fri
    businessHoursStart: "09:00",
    businessHoursEnd: "17:00",
    maxAdvanceBooking: 30,
    minAdvanceBooking: 1,
  })

  useEffect(() => {
    fetchSettings()
    fetchRooms()
  }, [])

  async function fetchSettings() {
    try {
      const res = await fetch("/api/settings")
      if (res.ok) {
        const data = await res.json()
        setFormData(data)
      }
    } catch (error) {
      toast.error("Failed to load settings")
    }
  }

  async function fetchRooms() {
    try {
      const res = await fetch("/api/rooms")
      if (res.ok) {
        const data = await res.json()
        setRooms(data)
      }
    } catch (error) {
      toast.error("Failed to load rooms")
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        toast.success("Settings saved successfully!")
        fetchSettings()
      } else {
        toast.error("Failed to save settings")
      }
    } catch (error) {
      toast.error("An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSaveRoom(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)

    try {
      const url = editingRoom ? `/api/rooms/${editingRoom.id}` : "/api/rooms"
      const method = editingRoom ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(roomForm),
      })

      if (res.ok) {
        toast.success(`Room ${editingRoom ? "updated" : "created"} successfully!`)
        setShowRoomForm(false)
        setEditingRoom(null)
        setRoomForm({ name: "", description: "" })
        fetchRooms()
      } else {
        toast.error(`Failed to ${editingRoom ? "update" : "create"} room`)
      }
    } catch (error) {
      toast.error("An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  async function handleDeleteRoom(roomId: string) {
    if (!confirm("Are you sure you want to delete this room? This will also delete all its bookings.")) {
      return
    }

    try {
      const res = await fetch(`/api/rooms/${roomId}`, {
        method: "DELETE",
      })

      if (res.ok) {
        toast.success("Room deleted successfully!")
        fetchRooms()
      } else {
        toast.error("Failed to delete room")
      }
    } catch (error) {
      toast.error("An error occurred")
    }
  }

  function startEditRoom(room: Room) {
    setEditingRoom(room)
    setRoomForm({
      name: room.name,
      description: room.description || "",
    })
    setShowRoomForm(true)
  }

  function cancelRoomForm() {
    setShowRoomForm(false)
    setEditingRoom(null)
    setRoomForm({ name: "", description: "" })
  }

  const toggleDay = (day: number) => {
    setFormData((prev) => ({
      ...prev,
      enabledDays: prev.enabledDays.includes(day)
        ? prev.enabledDays.filter((d) => d !== day)
        : [...prev.enabledDays, day].sort(),
    }))
  }

  if (status === "loading") {
    return <p className="text-sm text-gray-600">Loading session...</p>
  }

  if (status !== "authenticated") {
    return <p className="text-sm text-gray-600">Please log in to view settings.</p>
  }

  if (session.user?.role !== "ADMIN") {
    return (
      <div className="max-w-xl">
        <Card>
          <CardHeader>
            <CardTitle>Settings Restricted</CardTitle>
            <CardDescription>Only administrators can manage settings.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">Switch to an admin account to access tenant settings.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-3xl font-bold mb-2">Settings</h2>
        <p className="text-gray-600">Configure your booking system and manage rooms</p>
      </div>

      {/* Room Management Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Room Management</CardTitle>
              <CardDescription>Add, edit, or remove booking rooms</CardDescription>
            </div>
            <Button
              onClick={() => setShowRoomForm(!showRoomForm)}
              variant={showRoomForm ? "outline" : "default"}
            >
              {showRoomForm ? "Cancel" : "+ Add Room"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {showRoomForm && (
            <form onSubmit={handleSaveRoom} className="space-y-4 p-4 border rounded-lg bg-gray-50">
              <div className="space-y-2">
                <Label htmlFor="roomName">Room Name *</Label>
                <Input
                  id="roomName"
                  value={roomForm.name}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, name: e.target.value })
                  }
                  placeholder="e.g., Conference Room A"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="roomDescription">Description</Label>
                <Input
                  id="roomDescription"
                  value={roomForm.description}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, description: e.target.value })
                  }
                  placeholder="e.g., Large room with projector"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Saving..." : editingRoom ? "Update Room" : "Create Room"}
                </Button>
                <Button type="button" variant="outline" onClick={cancelRoomForm}>
                  Cancel
                </Button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {rooms.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No rooms yet. Click "Add Room" to create your first room.
              </p>
            ) : (
              <div className="space-y-2">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div>
                      <h4 className="font-medium">{room.name}</h4>
                      {room.description && (
                        <p className="text-sm text-gray-600">{room.description}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startEditRoom(room)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteRoom(room.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Booking Settings Section */}
      <Card>
        <CardHeader>
          <CardTitle>Booking Slots</CardTitle>
          <CardDescription>
            Configure how room bookings are divided into time slots
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="slotDuration">Booking Slot Duration (minutes)</Label>
              <Select
                id="slotDuration"
                value={formData.slotDuration.toString()}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    slotDuration: parseInt(e.target.value),
                  })
                }
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="restBefore">Rest Time Before (minutes)</Label>
                <Input
                  id="restBefore"
                  type="number"
                  min="0"
                  value={formData.restTimeBefore}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      restTimeBefore: parseInt(e.target.value),
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="restAfter">Rest Time After (minutes)</Label>
                <Input
                  id="restAfter"
                  type="number"
                  min="0"
                  value={formData.restTimeAfter}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      restTimeAfter: parseInt(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Enabled Days</Label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day, index) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(index)}
                    className={`px-4 py-2 rounded-md border transition-colors ${
                      formData.enabledDays.includes(index)
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startTime">Business Hours Start</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={formData.businessHoursStart}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      businessHoursStart: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime">Business Hours End</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={formData.businessHoursEnd}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      businessHoursEnd: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minAdvance">Min. Days in Advance</Label>
                <Input
                  id="minAdvance"
                  type="number"
                  min="0"
                  value={formData.minAdvanceBooking}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      minAdvanceBooking: parseInt(e.target.value),
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxAdvance">Max. Days in Advance</Label>
                <Input
                  id="maxAdvance"
                  type="number"
                  min="0"
                  value={formData.maxAdvanceBooking}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      maxAdvanceBooking: parseInt(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save Settings"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
