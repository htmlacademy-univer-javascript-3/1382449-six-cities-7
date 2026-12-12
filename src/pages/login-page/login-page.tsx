import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';

import { AppDispatch, RootState } from '../../store';
import HeaderNav from '../../components/header-nav/header-nav';
import { cities } from '../../consts';
import { changeCity } from '../../store/action';
import { login } from '../../store/api-actions';

export default function LoginPage() {
  const dispatch = useDispatch<AppDispatch>();
  const status = useSelector((state: RootState) => state.auth.authorizationStatus);
  const [randomCity] = useState(() => cities[Math.floor(Math.random() * cities.length)].name);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  if (status === 'auth') {
    return <Navigate to="/" replace />;
  }
  return (
    <div className="page page--gray page--login">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to="/">
                <img className="header__logo" src="img/logo.svg" alt="6 cities logo" width="81" height="41" />
              </Link>
            </div>
            <HeaderNav />
          </div>
        </div>
      </header>
      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>
            <form className="login__form form" onSubmit={(event) => {
              event.preventDefault();
              setError(false);
              setPending(true);
              dispatch(login({ email, password })).then((result) => {
                setPending(false);
                setError(login.rejected.match(result));
              });
            }}
            >
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden">E-mail</label>
                <input className="login__input form__input" type="email" name="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" required />
              </div>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden">Password</label>
                <input className="login__input form__input" type="password" name="password" value={password} onChange={(event) => setPassword(event.target.value)} pattern="(?=.*[A-Za-z])(?=.*[0-9])\S+" placeholder="Password" required />
              </div>
              {error && <p role="alert">Sign in failed. Please try again.</p>}
              <button className="login__submit form__submit button" type="submit" disabled={pending}>Sign in</button>
            </form>
          </section>
          <section className="locations locations--login locations--current">
            <div className="locations__item">
              <Link className="locations__item-link" to="/" onClick={() => {
                dispatch(changeCity(randomCity));
              }}
              >
                <span>{randomCity}</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
