import { Reveal } from "@/components/ui/Reveal";
import { ContactForm } from "./ContactForm";
import { useContent } from "@/cms/store";

/**
 * Kontaktný formulár ako posledná sekcia úvodu, pod newsletterom.
 *
 * Kotva `#formular` musí sedieť na NEHYBNOM obale, nie na Reveal. Ten sa
 * vysúva o 34 px nahor, takže by prehliadač doskroloval na miesto, odkiaľ sa
 * formulár vzápätí odsunie — a schoval by sa pod lištu.
 */
export function FormSection() {
  const { contact } = useContent();
  if (!contact.form.enabled) return null;
  return (
    <section className="relative bg-cream pt-24 pb-20 px-5">
      <div id="formular" data-kotva className="mx-auto w-full max-w-3xl">
        <Reveal direction="up"><ContactForm /></Reveal>
      </div>
    </section>
  );
}
