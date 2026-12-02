import { cities as cityOptions, CityName } from '../../consts';

type CitiesListProps = {
  cities: typeof cityOptions;
  selectedCity: CityName;
  onCityChange: (city: CityName) => void;
};

export default function CitiesList({ cities, selectedCity, onCityChange }: CitiesListProps): JSX.Element {
  return (
    <ul className="locations__list tabs__list">
      {cities.map((city) => (
        <li className="locations__item" key={city.name}>
          <a
            className={`locations__item-link tabs__item${city.name === selectedCity ? ' tabs__item--active' : ''}`}
            href="#"
            onClick={(event) => {
              event.preventDefault();
              onCityChange(city.name);
            }}
          >
            <span>{city.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
