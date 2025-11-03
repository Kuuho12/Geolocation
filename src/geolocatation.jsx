import { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './geolocation.css'

function Main() {
    const [coords, setCoords] = useState(null);
    const [error, setError] = useState(null);
    const zoom = 16;
    const defaultSrc = "https://www.openstreetmap.org/export/embed.html?bbox=3.4936523437500004%2C59.355596110016315%2C50.73486328125001%2C69.88501003874241&amp;layer=mapnik";
    let src = defaultSrc
    let locationTapa = ""
    const bigMapHref = coords
        ? `https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lon}#map=${zoom}/${coords.lat}/${coords.lon}`
        : "https://www.openstreetmap.org/?#map=6/64.74/23.47";
    useEffect(() => {
        if (!navigator.geolocation) {
            setError("Geolokaatio ei toimi tässä selaimessa");
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setCoords({
                    lat: position.coords.latitude,
                    lon: position.coords.longitude,
                    acc: position.coords.accuracy
                });
            },
            () => {
                setError("Sijainti ei ole käytössä");
            }
        );
    }, []);
    if (coords) {
        const lat = coords.lat;
        const lon = coords.lon;
        const accuracy = coords.acc
        // small bbox around the location; adjust delta for tighter/looser zoom
        const delta = 0.002; // ~200 m, tweak as needed for zoom level
        const lonMin = lon - delta;
        const lonMax = lon + delta;
        const latMin = lat - delta;
        const latMax = lat + delta;
        const bbox = `${lonMin},${latMin},${lonMax},${latMax}`;
        const circleParams = `&circle=${lat},${lon},${accuracy}`;
        src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${encodeURIComponent(lat + ',' + lon)}${circleParams}`;
        if(accuracy < 20) {
            locationTapa = "GPS:ään"
        } else if (accuracy < 500) {
            locationTapa = "WiFi-yhteyksiin"
        } else { locationTapa="IP:seen" }
    }
    return (
        <div className='container'>
            <iframe id="kartta" width="425" height="350" src={src} style={{border: "1px solid black"}}></iframe>
            <br/><small><a href={bigMapHref }>Näytä isommalla kartalla</a></small>
            <p id="locationteksti">
                {coords ? `Leveysaste: ${coords.lat},  pituusaste: ${coords.lon}` : (error || "Haetaan sijaintia...")}
            </p>
            <p id="tapateksti">{coords ? `Tarkkuus: ${coords.acc} m, sen perusteella sijainti perustuu ${locationTapa}` : ""}</p>
        </div>
    )
}

createRoot(document.getElementById('root')).render(
    <Main />
)