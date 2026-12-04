import { useState } from 'react';

const sortingOptions = [
  'Popular',
  'Price: low to high',
  'Price: high to low',
  'Top rated first',
] as const;

export type SortingOption = typeof sortingOptions[number];

type SortingOptionsProps = {
  selectedOption: SortingOption;
  onOptionChange: (option: SortingOption) => void;
};

export default function SortingOptions({ selectedOption, onOptionChange }: SortingOptionsProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="places__sorting" onKeyDown={(event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }}
    >
      <span className="places__sorting-caption">Sort by</span>{' '}
      <button className="places__sorting-type button" type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        {selectedOption}
        <svg className="places__sorting-arrow" width="7" height="4">
          <use xlinkHref="#icon-arrow-select" />
        </svg>
      </button>
      {isOpen && (
        <ul className="places__options places__options--custom places__options--opened">
          {sortingOptions.map((option) => (
            <li key={option}>
              <button
                className={`places__option button${option === selectedOption ? ' places__option--active' : ''}`}
                type="button"
                style={{ width: '100%', textAlign: 'left' }}
                onClick={() => {
                  onOptionChange(option);
                  setIsOpen(false);
                }}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
