'use client';

import React, { useEffect, useState } from 'react';
import { useEvent } from '@/context/event-context';
import { api } from '@/lib/api/client';
import { Guest, RoomAllocation, RoomAllocationStatus, Venue, VenueRoom } from '@/lib/api/types';
import { StatusPill } from '@/components/ui/status-pill';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/components/ui/toast';
import {
  Hotel,
  Users,
  Building,
  UserCheck,
  UserPlus,
  Plus,
  CheckCircle2,
  Sparkles,
  Search,
  Filter,
} from 'lucide-react';
import { clsx } from 'clsx';

export default function RoomAllocationPage() {
  const { activeEvent, activeEventId } = useEvent();
  const { showToast } = useToast();

  const [venues, setVenues] = useState<Venue[]>([]);
  const [allocations, setAllocations] = useState<RoomAllocation[]>([]);
  const [unassignedGuests, setUnassignedGuests] = useState<Guest[]>([]);
  const [selectedVenueId, setSelectedVenueId] = useState<string>('ven-01');
  const [isLoading, setIsLoading] = useState(true);

  // Assign Modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [targetRoom, setTargetRoom] = useState<{ room: VenueRoom; venueName: string } | null>(null);
  const [selectedGuestIdToAssign, setSelectedGuestIdToAssign] = useState<string>('');

  const fetchRoomsData = async () => {
    setIsLoading(true);
    try {
      const data = await api.getRoomAllocations(activeEventId);
      setVenues(data.venues);
      setAllocations(data.allocations);
      setUnassignedGuests(data.unassignedGuests);
      if (data.venues.length > 0 && !selectedVenueId) {
        setSelectedVenueId(data.venues[0].id);
      }
    } catch (e) {
      console.error(e);
      showToast('Failed to load room allocation grid', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRoomsData();
  }, [activeEventId]);

  const activeVenue = venues.find(v => v.id === selectedVenueId) || venues[0];

  const handleOpenAssignModal = (room: VenueRoom, venueName: string) => {
    setTargetRoom({ room, venueName });
    setSelectedGuestIdToAssign(unassignedGuests[0]?.id || '');
    setIsAssignModalOpen(true);
  };

  const handleConfirmAssign = async () => {
    if (!targetRoom || !selectedGuestIdToAssign) return;
    try {
      await api.assignRoomToGuest(
        activeEventId,
        targetRoom.room.id,
        targetRoom.room.room_number,
        targetRoom.venueName,
        selectedGuestIdToAssign
      );
      showToast(`Assigned Room ${targetRoom.room.room_number} successfully!`, 'success');
      setIsAssignModalOpen(false);
      fetchRoomsData();
    } catch (e) {
      showToast('Failed to assign room', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black font-heading text-brand-burgundy-950 tracking-tight">
            Room Allocation Grid
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">
            Hotel room inventory management and guest party allocations.
          </p>
        </div>

        {/* Venue Switcher Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {venues.map(v => {
            const isSelected = v.id === selectedVenueId;
            return (
              <button
                key={v.id}
                onClick={() => setSelectedVenueId(v.id)}
                className={clsx(
                  'px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer font-heading tracking-wide border whitespace-nowrap',
                  isSelected
                    ? 'bg-brand-burgundy-700 text-white border-brand-burgundy-800 shadow-xs'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'
                )}
              >
                {v.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Layout: Unassigned Drawer on side + Room Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Unassigned Guests Card (Left Sidebar on Desktop) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-brand-gold-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-heading font-bold text-brand-burgundy-950 text-sm">
                  Unassigned Guests
                </h3>
                <p className="text-[11px] text-gray-500">Need room allocation</p>
              </div>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                {unassignedGuests.length} Remaining
              </span>
            </div>

            {unassignedGuests.length === 0 ? (
              <div className="text-center py-6 text-xs text-gray-500">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="font-bold text-gray-800">All Guests Roomed!</p>
                <p className="text-[11px]">No unallocated guests remain.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                {unassignedGuests.map(g => (
                  <div
                    key={g.id}
                    className="p-3 rounded-xl border border-gray-200/80 bg-brand-ivory-50/50 hover:bg-brand-gold-50/60 transition-colors text-xs space-y-1.5"
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-bold text-gray-900 leading-snug">
                        {g.full_name}
                      </span>
                      {g.is_vip && <StatusPill type="vip" size="sm" />}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-gray-500">
                      <span>{g.side || 'Groom Side'}</span>
                      <span className="font-bold text-brand-burgundy-800">
                        {g.pax} Guests
                      </span>
                    </div>

                    {g.preferences && (
                      <p className="text-[10px] text-gray-500 bg-white p-1 rounded border truncate">
                        {g.preferences}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Room Inventory Grid (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-brand-gold-200/80 shadow-xs flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-heading text-brand-burgundy-950">
                {activeVenue?.name}
              </h3>
              <p className="text-xs text-gray-500">
                {activeVenue?.rooms?.length || 0} Rooms in Inventory • {activeVenue?.venue_type}
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-700">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                Assigned
              </span>
              <span className="flex items-center gap-1.5 text-gray-500">
                <span className="w-2.5 h-2.5 rounded-full bg-gray-300" />
                Vacant / Available
              </span>
            </div>
          </div>

          {/* Grid of rooms */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeVenue?.rooms?.map(room => {
              const allocation = allocations.find(
                a => a.room_id === room.id || a.room_number === room.room_number
              );
              const isAssigned = Boolean(allocation && allocation.guest_name);

              return (
                <div
                  key={room.id}
                  className={clsx(
                    'p-5 rounded-2xl border-2 transition-all flex flex-col justify-between space-y-4 bg-white',
                    isAssigned
                      ? 'border-emerald-300 shadow-xs bg-gradient-to-b from-emerald-50/20 to-white'
                      : 'border-gray-200 hover:border-brand-gold-400 hover:shadow-sm'
                  )}
                >
                  {/* Room Top Bar */}
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-heading font-black text-xl text-brand-burgundy-950">
                            Room {room.room_number}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-gray-500 mt-0.5">
                          {room.room_type || 'Standard Room'} • {room.floor}
                        </p>
                      </div>

                      <StatusPill
                        type="room"
                        status={isAssigned ? RoomAllocationStatus.ASSIGNED : RoomAllocationStatus.HELD}
                        label={isAssigned ? 'Occupied' : 'Available'}
                        size="sm"
                      />
                    </div>

                    {/* Guest Allocation Info */}
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      {isAssigned ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-bold text-gray-400">
                              Guest Allocated
                            </span>
                            {allocation?.is_vip && <StatusPill type="vip" size="sm" />}
                          </div>
                          <p className="font-bold text-sm text-gray-900 font-heading">
                            {allocation?.guest_name}
                          </p>
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>Phone: {allocation?.guest_phone || '—'}</span>
                            <span className="font-bold text-emerald-800">
                              {allocation?.guest_pax} Pax
                            </span>
                          </div>
                          {allocation?.notes && (
                            <p className="text-[10px] text-gray-600 italic bg-amber-50 p-1.5 rounded mt-1">
                              {allocation.notes}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-4 text-gray-400 text-xs">
                          <Hotel className="w-6 h-6 mx-auto mb-1 opacity-40" />
                          <span>No guest assigned</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Room Footer Action */}
                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[11px] text-gray-500">
                      Max {room.max_occupancy} Pax
                    </span>

                    {isAssigned ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenAssignModal(room, activeVenue.name)}
                      >
                        Reassign
                      </Button>
                    ) : (
                      <Button
                        variant="gold"
                        size="sm"
                        onClick={() => handleOpenAssignModal(room, activeVenue.name)}
                        leftIcon={<Plus className="w-3.5 h-3.5" />}
                      >
                        Assign Guest
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Assign Room Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title={`Assign Room ${targetRoom?.room.room_number || ''}`}
        subtitle={`Venue: ${targetRoom?.venueName} • Max Occupancy: ${targetRoom?.room.max_occupancy || 2} Pax`}
        maxWidth="md"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsAssignModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="gold" size="sm" onClick={handleConfirmAssign}>
              Confirm Room Allocation
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
              Select Guest Party to Assign
            </label>
            <select
              value={selectedGuestIdToAssign}
              onChange={e => setSelectedGuestIdToAssign(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-brand-burgundy-600 bg-white"
            >
              {unassignedGuests.map(g => (
                <option key={g.id} value={g.id}>
                  {g.full_name} ({g.pax} Pax — {g.side || 'Groom Side'})
                </option>
              ))}
            </select>
          </div>

          <div className="p-3 rounded-xl bg-brand-gold-50 border border-brand-gold-300 text-xs text-brand-gold-900">
            <span className="font-bold block mb-0.5">Guest Portal Visibility:</span>
            Once assigned, this room number and hotel property will automatically be visible in the guest’s mobile portal.
          </div>
        </div>
      </Modal>
    </div>
  );
}
