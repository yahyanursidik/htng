import Apple from "../orchard/Apple";
import Icon from "../guide/Icon";

interface Props {
  value: string;
  second?: boolean;
  change: (value: string) => void;
}

// A small collection for the first calculations. Longer numbers, signs and decimals
// stay entirely under the learner's control in the original field.
export default function OperandObjects({ value, second = false, change }: Props) {
  if (value !== "" && !/^([0-9]|10)$/.test(value)) return null;
  const count = Number(value);
  const label = second ? "kedua" : "pertama";
  return (
    <div class="operand-objects">
      <button
        type="button"
        class="quiet"
        aria-label={"Ambil satu apel " + label}
        disabled={!count}
        onClick={() => change(String(count - 1))}
      >
        <Icon name="minus" size={22} />
      </button>
      <div class="operand-apples" aria-hidden="true" data-empty={!count}>
        {count ? (
          Array.from({ length: count }, (_, i) => <Apple key={i} gold={second} />)
        ) : value ? (
          <b>0</b>
        ) : (
          <Icon name="touch" size={23} />
        )}
      </div>
      <button
        type="button"
        class="quiet"
        aria-label={"Tambah satu apel " + label}
        disabled={count === 10}
        onClick={() => change(String(count + 1))}
      >
        <Icon name="plus" size={22} />
      </button>
    </div>
  );
}
