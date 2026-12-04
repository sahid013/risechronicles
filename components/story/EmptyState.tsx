import { Character } from '@/components/brand/Character';
import { ToyObject } from '@/components/brand/ToyObject';
import { HouseText } from '@/components/ui/HouseText';
import { SubscribePill } from '@/components/ui/SubscribePill';

/** Friendly "nothing here yet" panel with the open-book object and the Subscribe pill. */
export function EmptyState({ title, text, subscribe, subscribeAria, as = 'h2', withCharacter = true }: { title: string; text: string; subscribe: string; subscribeAria: string; as?: 'h2' | 'h3'; withCharacter?: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-[30px] border-4 border-plum bg-cream/90 shadow-[0_6px_0_var(--purple)]">
      <div className="flex flex-col items-center gap-6 px-6 pb-4 pt-10 text-center sm:flex-row sm:items-end sm:px-10 sm:text-left">
        <div className="flex-1 pb-6">
          <HouseText as={as} size="lg" fill="yellow">
            {title}
          </HouseText>
          <p className="prose-read mx-auto mt-4 max-w-xl sm:mx-0">{text}</p>
          <div className="mt-6">
            <SubscribePill label={subscribe} ariaLabel={subscribeAria} />
          </div>
        </div>
        <div className="flex items-end gap-2">
          <ToyObject name="open-book" size={150} entry="grow" idle="float" onFloor />
          {withCharacter && <Character name="reader" height={220} className="hidden sm:inline-block" />}
        </div>
      </div>
      <div className="floor-band h-8" aria-hidden="true" />
    </div>
  );
}
