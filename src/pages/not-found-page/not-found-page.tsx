import { NavLink } from 'react-router-dom';
import HeaderNav from '../../components/header-nav/header-nav';
import './not-found-page.css';

export default function NotFoundPage() {
  return (
    <div className='not-found-page'>
      <header className='header'><div className='container'><div className='header__wrapper'><HeaderNav /></div></div></header>
      <h1 className='not-found-page__title'>404</h1>
      <p className='not-found-page__text'>Ошибка. Страница не найдена</p>
      <NavLink to='/' className='not-found-page__link'>
        Вернуться к главной странице
      </NavLink>
    </div>
  );
}
