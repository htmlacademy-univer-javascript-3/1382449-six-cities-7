import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { RootState } from '../store';
import Spinner from './spinner/spinner';

type PrivateRouteProps = { children: JSX.Element };

export default function PrivateRoute({ children }: PrivateRouteProps): JSX.Element {
  const status = useSelector((state: RootState) => state.auth.authorizationStatus);
  if (status === 'unknown') {
    return <Spinner />;
  }
  return status === 'auth' ? children : <Navigate to="/login" replace />;
}
