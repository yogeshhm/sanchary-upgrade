import { useEffect, useRef, useState } from 'react';
import { X, CheckCircle2, MessageCircle } from 'lucide-react';
import {
  FLEET_VEHICLES,
  PHONE_DISPLAY,
  buildWhatsAppUrl,
  type VehicleId,
} from '../data/fleetData';

interface BookingDialogProps {
  open: boolean;
  initialMode: 'vehicle' | 'tour';
  initialVehicle: VehicleId;
  initialDestination?: string;
  onClose: () => void;
}

export function BookingDialog({
  open,
  initialMode,
  initialVehicle,
  initialDestination = '',
  onClose,
}: BookingDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [mode, setMode] = useState<'vehicle' | 'tour'>(initialMode);
  const [vehicleId, setVehicleId] = useState<VehicleId>(initialVehicle);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [summaryText, setSummaryText] = useState<string>('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setMode(initialMode);
      setVehicleId(initialVehicle);
      setSubmittedUrl(null);
      setSummaryText('');
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, initialMode, initialVehicle]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      return () => {
        dialog.removeEventListener('close', handleClose);
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const first = form.querySelector<HTMLElement>(':invalid');
      first?.focus();
      return;
    }
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const pickup = String(data.get('pickup') || 'Bengaluru').trim();
    const dest = String(data.get('destination') || '').trim();
    const date = String(data.get('travel_date') || '').trim();
    const guests = String(data.get('guests') || '').trim();
    const notes = String(data.get('notes') || '').trim();
    const selectedVeh = FLEET_VEHICLES.find((v) => v.id === vehicleId);

    const lines = [
      `Hello Sanchari Milestone, I'd like a round-trip quote:`,
      `Type: ${mode === 'vehicle' ? 'Book Vehicle' : 'Custom Tour Plan'}`,
      mode === 'vehicle' && selectedVeh ? `Vehicle: ${selectedVeh.whatsappLabel}` : null,
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Pickup: ${pickup}`,
      `Destination(s): ${dest}`,
      `Date: ${date}`,
      guests ? `Travellers: ${guests}` : null,
      notes ? `Notes: ${notes}` : null,
    ].filter(Boolean);

    const msg = lines.join('\n');
    setSummaryText(msg);
    setSubmittedUrl(buildWhatsAppUrl(msg));
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="booking-dialog-title"
      className="sheet-dialog"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="sheet-inner">
        <div className="sheet-header">
          <div>
            <p className="kicker">Sanchari Milestone · Bengaluru Desk</p>
            <h1 id="booking-dialog-title" className="sheet-title">
              {mode === 'vehicle' ? 'Reserve a vehicle' : 'Plan a custom journey'}
            </h1>
          </div>
          <button
            type="button"
            className="icon-close"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close booking form"
          >
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        {submittedUrl ? (
          <div className="sheet-success" role="status">
            <CheckCircle2 size={32} strokeWidth={1.5} className="success-check" />
            <h2>Your quote summary is ready</h2>
            <p>
              Tap below to send your trip details straight to our Bengaluru desk on WhatsApp ({PHONE_DISPLAY}).
              Trips are round-trip by default; tolls, parking, and optional stays are quoted upfront.
            </p>
            <pre className="summary-preview">{summaryText}</pre>
            <div className="sheet-actions">
              <button type="button" className="btn-secondary" onClick={() => setSubmittedUrl(null)}>
                Edit Details
              </button>
              <a
                href={submittedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-solid"
              >
                <MessageCircle size={16} strokeWidth={1.8} />
                Send on WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <form ref={formRef} className="booking-form" onSubmit={handleSubmit} noValidate>
            <div className="mode-switch" role="tablist" aria-label="Enquiry type">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'vehicle'}
                className={`mode-tab ${mode === 'vehicle' ? 'active' : ''}`}
                onClick={() => setMode('vehicle')}
              >
                Book Vehicle
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'tour'}
                className={`mode-tab ${mode === 'tour' ? 'active' : ''}`}
                onClick={() => setMode('tour')}
              >
                Custom Tour Plan
              </button>
            </div>

            {mode === 'vehicle' && (
              <fieldset className="form-fieldset">
                <legend>Select vehicle from our fleet</legend>
                <div className="vehicle-picker">
                  {FLEET_VEHICLES.map((v) => (
                    <label
                      key={v.id}
                      className={`veh-choice ${vehicleId === v.id ? 'selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="vehicle"
                        value={v.id}
                        checked={vehicleId === v.id}
                        onChange={() => setVehicleId(v.id)}
                      />
                      <span className="veh-choice-name">{v.name}</span>
                      <span className="veh-choice-meta">{v.seats}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="bk-name">Full name *</label>
                <input id="bk-name" name="name" type="text" autoComplete="name" required minLength={2} autoFocus />
                <span className="field-err">Enter your name.</span>
              </div>
              <div className="field">
                <label htmlFor="bk-phone">WhatsApp / Mobile *</label>
                <input
                  id="bk-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  pattern="[0-9+\-\s]{10,15}"
                  required
                />
                <span className="field-err">Enter a 10-digit mobile number.</span>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="bk-pickup">Pickup location *</label>
                <input id="bk-pickup" name="pickup" type="text" defaultValue="Bengaluru" required />
                <span className="field-err">Enter pickup city or area.</span>
              </div>
              <div className="field">
                <label htmlFor="bk-dest">Destination(s) *</label>
                <input
                  id="bk-dest"
                  name="destination"
                  type="text"
                  defaultValue={initialDestination}
                  key={initialDestination}
                  placeholder="e.g. Coorg, Tirupati, Shirdi"
                  required
                />
                <span className="field-err">Enter at least one destination.</span>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="bk-date">Planned travel date *</label>
                <input id="bk-date" name="travel_date" type="date" required />
                <span className="field-err">Select a travel date.</span>
              </div>
              <div className="field">
                <label htmlFor="bk-guests">Number of travellers *</label>
                <input
                  id="bk-guests"
                  name="guests"
                  type="number"
                  min={1}
                  max={60}
                  defaultValue={vehicleId === 'innova' ? 6 : vehicleId === 'tempo' ? 14 : 30}
                  required
                />
                <span className="field-err">Enter traveller count.</span>
              </div>
            </div>

            <div className="field">
              <label htmlFor="bk-notes">
                {mode === 'tour'
                  ? 'Stays, meals, temple darshan or sightseeing preferences'
                  : 'Trip notes (optional)'}
              </label>
              <textarea
                id="bk-notes"
                name="notes"
                rows={2}
                maxLength={400}
                placeholder="Round-trip by default. Mention multi-day stops or special assistance."
              />
            </div>

            <div className="sheet-actions">
              <button type="button" className="btn-secondary" onClick={() => dialogRef.current?.close()}>
                Cancel
              </button>
              <button type="submit" className="btn-solid">
                Prepare WhatsApp Quote
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
