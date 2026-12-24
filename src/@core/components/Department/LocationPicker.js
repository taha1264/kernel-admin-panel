import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import toast from 'react-hot-toast'
import { MapPin } from 'react-feather'

const HandleMapClick = ({ onSelected }) => {
  useMapEvents({
    click(e) {
      onSelected({
        lat: e.latlng.lat,
        lng: e.latlng.lng
      })
    }
  })

  return null
}

const MapController = ({ position }) => {
  const map = useMap()

  useEffect(() => {
    map.invalidateSize({ pan: false })
    map.setView(position, map.getZoom(), { animate: false })
  }, [map, position])

  return null
}

const LocationPicker = ({
  setLocation = undefined,
  isAbsolute = false,
  coordinates,
  buildingDetailsData = undefined,
  markerPos = null
}) => {
  const [position, setPosition] = useState(coordinates)

  const [selected, setSelected] = useState(markerPos)

  const handleOnMapSelect = ({ lat, lng }) => {
    const location = { lat, lng }

    setPosition([lat, lng])
    setSelected([lat, lng])

    if (setLocation) setLocation(location)
  }

  const getUserCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        handleOnMapSelect({
          lat: coords.latitude,
          lng: coords.longitude
        })
      },
      () => {
        toast.error('دسترسی به موقعیت مکانی ممکن نیست')
      }
    )
  }

  return (
    <div style={{ margin: '20px 0', position: 'relative', direction: 'ltr' }}>
      {!isAbsolute && (
        <button
          type='button'
          onClick={getUserCurrentLocation}
          style={{
            backgroundColor: '#fff',
            padding: '8px 12px',
            borderRadius: '16px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            marginBottom: '20px',
            cursor: 'pointer',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            position: 'absolute',
            bottom: '8px',
            right: '8px',
            zIndex: 150,
            border: 'none',
            transition: 'box-shadow 0.2s ease'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.boxShadow = '0 10px 15px rgba(0, 0, 0, 0.1)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}
        >
          <MapPin size={20} />
          موقعیت فعلی من
        </button>
      )}

      <MapContainer
        center={position}
        zoom={13}
        style={{
          width: '100%',
          height: '200px',
          zIndex: '100',
          direction: 'ltr'
        }}
        dragging={isAbsolute ? false : true}
        scrollWheelZoom={isAbsolute ? false : true}
        doubleClickZoom={isAbsolute ? false : true}
        keyboard={isAbsolute ? false : true}
      >
        <TileLayer
          url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          attribution='&copy; OpenStreetMap contributors'
        />

        {!isAbsolute && <HandleMapClick onSelected={handleOnMapSelect} />}

        <MapController position={position} />

        {selected && <Marker position={selected} />}

        {isAbsolute && <Marker position={position} />}

        {buildingDetailsData?.latitude && <Marker position={position} />}
      </MapContainer>
    </div>
  )
}

export { LocationPicker }
