export default function Header({ count, total }) {
  return (
    <header className="header">
      <div className="wrap header__row">
        <div>
          <p className="header__eyebrow">Album kolekcjonera</p>
          <h1 className="header__title">Kolekcja
            <br />
            Koszulek
          </h1>
        </div>
        <div className="header__count">
          Pokazano <b>{count}</b> / {total}
        </div>
      </div>
    </header>
  )
}
