import './spinner.css';

export default function Spinner(): JSX.Element {
  return (
    <div className="spinner" role="status">
      <span className="spinner__circle" />
      <span className="visually-hidden">Loading offers</span>
    </div>
  );
}
