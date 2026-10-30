import { Stethoscope } from "./Stethoscope";
import { HeartPulse } from "./HeartPulse";
import { Cross } from "./Cross";
import { Bandage } from "./Bandage";
import { Thermometer } from "./Thermometer";
import { Star } from "./Star";
import { TeddyBear } from "./TeddyBear";
import { EkgLine } from "./EkgLine";
import { Dna } from "./Dna";
import { CheckCircle } from "./CheckCircle";
import { Plus } from "./Plus";
import { Syringe } from "./Syringe";
import { Capsule } from "./Capsule";
import { FirstAidKit } from "./FirstAidKit";
import { BabyBottle } from "./BabyBottle";
import { Tooth } from "./Tooth";
import { Drop } from "./Drop";
import { Clipboard } from "./Clipboard";
import { ShieldCross } from "./ShieldCross";
import { Molecule } from "./Molecule";

/**
 * Dvadsať zdravotníckych ikon v jednotnom rukopise.
 *
 * Poradie je zámerne stále rovnaké — pozadie si z poľa vyberá podľa
 * vypočítaného čísla, takže rovnaké zadanie dá vždy rovnaké rozloženie.
 * Nové ikony pridávajte NA KONIEC, inak sa rozloženie na celom webe preskladá.
 */
export const MEDICAL_ICONS = [
  Stethoscope,
  HeartPulse,
  Cross,
  Bandage,
  Thermometer,
  Star,
  TeddyBear,
  EkgLine,
  Dna,
  CheckCircle,
  Plus,
  Syringe,
  Capsule,
  FirstAidKit,
  BabyBottle,
  Tooth,
  Drop,
  Clipboard,
  ShieldCross,
  Molecule,
] as const;

export {
  Stethoscope,
  HeartPulse,
  Cross,
  Bandage,
  Thermometer,
  Star,
  TeddyBear,
  EkgLine,
  Dna,
  CheckCircle,
  Plus,
  Syringe,
  Capsule,
  FirstAidKit,
  BabyBottle,
  Tooth,
  Drop,
  Clipboard,
  ShieldCross,
  Molecule,
};
