import { render } from '@testing-library/react';
import Map from './map';
import { testOffer } from '../../test-data';

const mocks = vi.hoisted(() => ({ removeMap: vi.fn(), removeLayer: vi.fn(), setIcon: vi.fn(), marker: vi.fn(), icon: vi.fn((options: { iconUrl: string }) => options) }));
vi.mock('leaflet', () => ({
  Map: class {
    remove = mocks.removeMap;
  },
  icon: mocks.icon,
  tileLayer: () => ({ addTo: vi.fn() }),
  layerGroup: () => ({ addTo: vi.fn().mockReturnThis(), remove: mocks.removeLayer }),
  marker: mocks.marker.mockImplementation(() => ({ addTo: vi.fn().mockReturnThis(), setIcon: mocks.setIcon })),
}));

describe('Map', () => {
  it('renders markers, highlights the active one and cleans up', () => {
    const { rerender, unmount } = render(<Map offers={[testOffer]} activeOfferId={null} latitude={48.8} longitude={2.3} zoom={12} />);
    expect(mocks.marker).toHaveBeenCalledWith([testOffer.location.latitude, testOffer.location.longitude], expect.objectContaining({ title: testOffer.title }));
    rerender(<Map offers={[testOffer]} activeOfferId="one" latitude={48.8} longitude={2.3} zoom={12} />);
    expect(mocks.setIcon).toHaveBeenLastCalledWith(expect.objectContaining({ iconUrl: '/img/pin-active.svg' }));
    unmount();
    expect(mocks.removeLayer).toHaveBeenCalled();
    expect(mocks.removeMap).toHaveBeenCalled();
  });
});
