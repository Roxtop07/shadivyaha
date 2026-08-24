'use client';

import React, { useEffect, useState } from 'react';
import { useGuestAuth } from '@/context/guest-auth-context';
import { api } from '@/lib/api/client';
import { GuestDocumentItem } from '@/lib/api/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import {
  FileText,
  Upload,
  Camera,
  CheckCircle2,
  FileCheck,
  Sparkles,
  Plane,
  Shield,
  Trash2,
} from 'lucide-react';
import { clsx } from 'clsx';
import { format } from 'date-fns';

export default function GuestDocumentsPage() {
  const { dict, guestId } = useGuestAuth();
  const { showToast } = useToast();

  const [documents, setDocuments] = useState<GuestDocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedPurpose, setSelectedPurpose] = useState<'guest_id_proof' | 'guest_travel_ticket'>('guest_id_proof');

  const fetchDocs = async () => {
    setIsLoading(true);
    try {
      const data = await api.getGuestDocuments(guestId);
      setDocuments(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, [guestId]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileSizeKb = Math.round(file.size / 1024);
      await api.uploadGuestDocument(guestId, file.name, file.type, fileSizeKb, selectedPurpose);
      showToast('Document uploaded successfully!', 'success');
      fetchDocs();
    } catch (err) {
      showToast('Failed to upload document', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold font-heading text-brand-burgundy-950">
          {dict.portal.docs.title}
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          {dict.portal.docs.subtitle}
        </p>
      </div>

      {/* Purpose Switcher Tabs */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <button
          type="button"
          onClick={() => setSelectedPurpose('guest_id_proof')}
          className={clsx(
            'p-3 rounded-2xl border flex items-center justify-center gap-2 font-bold transition-all cursor-pointer font-heading tracking-wide',
            selectedPurpose === 'guest_id_proof'
              ? 'bg-brand-burgundy-700 text-white border-brand-burgundy-800 shadow-xs'
              : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'
          )}
        >
          <Shield className="w-4 h-4" />
          <span>{dict.portal.docs.idProof}</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedPurpose('guest_travel_ticket')}
          className={clsx(
            'p-3 rounded-2xl border flex items-center justify-center gap-2 font-bold transition-all cursor-pointer font-heading tracking-wide',
            selectedPurpose === 'guest_travel_ticket'
              ? 'bg-brand-burgundy-700 text-white border-brand-burgundy-800 shadow-xs'
              : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'
          )}
        >
          <Plane className="w-4 h-4" />
          <span>{dict.portal.docs.ticket}</span>
        </button>
      </div>

      {/* Drag Drop / Mobile Upload Card */}
      <div className="p-6 rounded-3xl bg-white border-2 border-dashed border-brand-gold-300 text-center flex flex-col items-center justify-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-brand-gold-100 flex items-center justify-center text-brand-gold-800">
          <Upload className="w-6 h-6" />
        </div>

        <div>
          <h4 className="font-heading font-bold text-sm text-brand-burgundy-950">
            {dict.portal.docs.uploadPrompt}
          </h4>
          <p className="text-[11px] text-gray-500 mt-0.5">
            {dict.portal.docs.uploadFormats}
          </p>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <label className="cursor-pointer">
            <Button
              variant="gold"
              size="md"
              isLoading={uploading}
              leftIcon={<Upload className="w-4 h-4" />}
            >
              Choose File
            </Button>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <label className="cursor-pointer">
            <Button
              variant="outline"
              size="md"
              leftIcon={<Camera className="w-4 h-4 text-brand-burgundy-700" />}
            >
              Take Photo
            </Button>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Uploaded Documents List */}
      <div className="space-y-3 pt-2">
        <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-brand-burgundy-950">
          {dict.portal.docs.uploadedDocs} ({documents.length})
        </h3>

        {documents.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white border border-gray-200 text-center text-xs text-gray-400">
            No documents uploaded yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {documents.map(doc => (
              <div
                key={doc.id}
                className="p-3.5 rounded-2xl bg-white border border-brand-gold-200/80 shadow-2xs flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-ivory-100 flex items-center justify-center text-brand-burgundy-700 shrink-0">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 truncate max-w-[180px]">
                      {doc.file_name}
                    </p>
                    <p className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">
                      <span>{doc.file_size_kb} KB</span>
                      <span>•</span>
                      <span className="capitalize">{doc.purpose.replace(/guest_|_/g, ' ')}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-emerald-700 font-bold text-[11px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verified</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
