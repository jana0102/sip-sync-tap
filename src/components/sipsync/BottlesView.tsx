import { ChevronRight, Radio, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatAmount, type SipState, type Unit } from "@/lib/sipsync-store";

interface BottlesViewProps {
  stickers: SipState["stickers"];
  unit: Unit;
  onTap: (sticker: SipState["stickers"][number]) => void;
  onManage: () => void;
}

export function BottlesView({ stickers, unit, onTap, onManage }: BottlesViewProps) {
  return (
    <div className="app-screen bottles-screen">
      <section className="nfc-hero" aria-label="NFC bottle logging">
        <div className="nfc-orbits" aria-hidden="true">
          <span />
          <span />
          <span className="nfc-orbit-core">
            <Radio />
          </span>
        </div>
        <h2>Tap. Sip. Done.</h2>
        <p>Hold your phone near a SipSync sticker, or choose a bottle below.</p>
      </section>

      <section className="bottle-list-section">
        <div className="section-heading">
          <h2>Your bottles</h2>
          <span>{stickers.length} connected</span>
        </div>
        <div className="app-list bottle-list">
          {stickers.map((sticker) => (
            <Button
              variant="app"
              className="bottle-row"
              key={sticker.id}
              onClick={() => onTap(sticker)}
            >
              <span className="bottle-icon">
                <Radio />
              </span>
              <span className="bottle-copy">
                <strong>{sticker.name}</strong>
                <span>
                  {formatAmount(sticker.amountMl, unit)} per tap
                  {sticker.askEveryTime ? " · Asks first" : ""}
                </span>
              </span>
              <span className="bottle-tap">Log</span>
              <ChevronRight aria-hidden="true" />
            </Button>
          ))}
          {stickers.length === 0 && (
            <div className="empty-state compact-empty">
              <span className="empty-icon">
                <Radio />
              </span>
              <h3>No bottles connected</h3>
              <p>Add an NFC sticker to start tapping.</p>
            </div>
          )}
        </div>
        <Button variant="ghost" className="manage-bottles" onClick={onManage}>
          <Settings2 /> Manage bottle stickers
        </Button>
      </section>
      <p className="nfc-note">
        NFC tapping works on supported Android devices. Bottle buttons are always available.
      </p>
    </div>
  );
}
