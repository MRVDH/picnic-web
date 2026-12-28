"use client";

import { type FormEvent, type ReactNode, useState } from "react";

import { FilledButton } from "@/components/ui/filled-button";
import { RadioDot } from "@/components/ui/radio-dot";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { useTranslations } from "@/contexts/country-context";
import {
  ACCESS_CODE_TYPES,
  type AddressDetails,
  type AddressDetailsData,
} from "@/lib/core/user-types";

/** The floors the app lets the user choose from; 0 is the ground floor. */
const LOWEST_FLOOR = -4;
const HIGHEST_FLOOR = 50;
const FLOORS = Array.from({ length: HIGHEST_FLOOR - LOWEST_FLOOR + 1 }, (_, i) => i + LOWEST_FLOOR);

type AddressDetailsFormProps = AddressDetailsData & {
  saving: boolean;
  onSave: (details: AddressDetails) => void;
};

/**
 * "Help ons je voordeur vinden": the sections of the app's form. Which ones show depends on the
 * building and on the `fields` Picnic asks for in the user's country.
 */
export function AddressDetailsForm({ details, fields, saving, onSave }: AddressDetailsFormProps) {
  const t = useTranslations();
  const [form, setForm] = useState(details);
  const [floorError, setFloorError] = useState(false);

  const set = (changes: Partial<AddressDetails>) =>
    setForm((previous) => ({ ...previous, ...changes }));
  const isApartment = form.buildingType === "APARTMENT";
  const shows = (field: string) => fields.includes(field);

  const codeLabels: Record<string, string> = {
    HOUSE: t.addressAccessCodesHouse,
    GATE: t.addressGate,
    FIRST_DOOR: t.addressFirstDoor,
    SECOND_DOOR: t.addressSecondDoor,
    ELEVATOR: t.addressElevatorCode,
  };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const missesFloor = isApartment && shows("floor") && form.floor === null;
    setFloorError(missesFloor);
    if (!missesFloor) onSave(form);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {shows("building_type") && (
        <Card title={t.addressBuildingType}>
          <Choice
            label={t.addressBuildingType}
            value={form.buildingType}
            options={[
              ["HOUSE", t.addressHouse],
              ["APARTMENT", t.addressApartment],
            ]}
            onChange={(buildingType) => set({ buildingType })}
          />
        </Card>
      )}

      {isApartment && shows("building_identifier") && (
        <TextCard
          title={t.addressBuildingName}
          placeholder={t.addressBuildingNamePlaceholder}
          value={form.buildingName}
          onChange={(buildingName) => set({ buildingName })}
        />
      )}

      {isApartment && shows("floor") && (
        <Card title={t.addressFloor}>
          <select
            aria-label={t.addressFloor}
            aria-invalid={floorError}
            value={form.floor ?? ""}
            onChange={(event) => {
              set({ floor: event.target.value === "" ? null : Number(event.target.value) });
              setFloorError(false);
            }}
            className={`text-foreground w-full rounded-lg border bg-white px-3 py-2.5 ${floorError ? "border-picnic-red" : "border-input-border"}`}
          >
            <option value="" disabled>
              {t.addressFloorEmpty}
            </option>
            {FLOORS.map((floor) => (
              <option key={floor} value={floor}>
                {floor === 0
                  ? t.addressFloorGround
                  : floor < 0
                    ? `${t.addressFloor} ${floor}`
                    : t.floorNumber.replace("{floor}", String(floor))}
              </option>
            ))}
          </select>
          {floorError && (
            <p role="alert" className="text-picnic-red mt-1 text-sm">
              {t.addressFloorEmpty}
            </p>
          )}
        </Card>
      )}

      {isApartment && shows("apartment_number") && (
        <TextCard
          title={t.addressApartmentNumber}
          placeholder={t.addressApartmentNumberPlaceholder}
          value={form.apartmentNumber}
          onChange={(apartmentNumber) => set({ apartmentNumber })}
        />
      )}

      {isApartment && shows("elevator") && (
        <Card title={t.addressElevator}>
          <Choice
            label={t.addressElevator}
            value={form.elevator}
            options={[
              [true, t.yesLabel],
              [false, t.noLabel],
            ]}
            onChange={(elevator) => set({ elevator })}
          />
        </Card>
      )}

      {shows("intercom") && (
        <TextCard
          title={t.addressIntercom}
          placeholder={t.addressIntercomPlaceholder}
          value={form.intercom}
          onChange={(intercom) => set({ intercom })}
        />
      )}

      {shows("access_codes") && (
        <Card title={isApartment ? t.addressAccessCodesApartment : t.addressAccessCodesHouse}>
          <div className="space-y-3">
            {ACCESS_CODE_TYPES[form.buildingType].map((type) => (
              <TextField
                key={type}
                label={codeLabels[type]}
                placeholder={t.addressAccessCodePlaceholder}
                value={form.accessCodes[type] ?? ""}
                onChange={(event) =>
                  set({ accessCodes: { ...form.accessCodes, [type]: event.target.value } })
                }
                autoComplete="off"
              />
            ))}
          </div>
        </Card>
      )}

      <Card title={t.addressInstruction}>
        <TextArea
          placeholder={t.addressInstructionPlaceholder}
          value={form.instruction}
          onChange={(event) => set({ instruction: event.target.value })}
        />
      </Card>

      <FilledButton type="submit" loading={saving}>
        {t.saveButton}
      </FilledButton>
    </form>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-[#f8f5f2] bg-[#fcfaf9] p-4">
      <h2 className="text-foreground mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function TextCard({
  title,
  placeholder,
  value,
  onChange,
}: {
  title: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <section className="rounded-xl border border-[#f8f5f2] bg-[#fcfaf9] p-4">
      <TextField
        label={title}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
      />
    </section>
  );
}

function Choice<T extends string | boolean>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | null;
  options: [T, string][];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-6">
      {options.map(([option, optionLabel]) => (
        <button
          key={String(option)}
          type="button"
          role="radio"
          aria-checked={value === option}
          onClick={() => onChange(option)}
          className="text-foreground flex items-center gap-3 py-1"
        >
          <RadioDot selected={value === option} />
          {optionLabel}
        </button>
      ))}
    </div>
  );
}
