import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { APIs, SERVERDriverlocationHub } from "../services/HttpService";
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { IDriverLocation, IGeoLocationCardGridDTO, IGeoLocationCardGridFilter } from '../interfaces/DriverLocation';
import { useAuth } from '../context/AuthContext';
import { Tooltip } from 'react-leaflet';

import vehicleIconImg from '../assets/icons/redcarNav.png'; // use your own icon
import { formatAddress } from '../interfaces/Address';

const vehicleIcon = new L.Icon({
    iconUrl: vehicleIconImg,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
});

// Fix default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

const DriverListMap = () => {
    const { user } = useAuth() ?? {};
    const [geoCardDetails, setGeoCardDetails] = useState<Record<number, IGeoLocationCardGridDTO>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [driverLocations, setDriverLocations] = useState<Record<number, IDriverLocation>>({});

    const loadGeoCardDetails = async () => {
        try {
            setIsLoading(true);
            const filter: IGeoLocationCardGridFilter = {
                userId: user?.userId ?? 0,
                supplierId: 0, // or appropriate logic
            };

            const data = await APIs.driverLocation.GetGeoLocationCardGridDetails(filter);

            // Convert array to Record<number, IGeoLocationCardGridDTO>
            const dataByDriverId = data.reduce((acc, item) => {
                if (item.driverId !== undefined && item.driverId !== null) {
                    acc[item.driverId] = item;
                }
                return acc;
            }, {} as Record<number, IGeoLocationCardGridDTO>);

            setGeoCardDetails(dataByDriverId);
        } catch (error) {
            console.error('Failed to load vehicles:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (Object.keys(geoCardDetails).length === 0) return;

        setGeoCardDetails((prevDetails) => {
            const updatedDetails: Record<number, IGeoLocationCardGridDTO> = {};

            for (const driverIdStr in prevDetails) {
                const driverId = Number(driverIdStr);
                const existing = prevDetails[driverId];
                const loc = driverLocations[driverId];

                updatedDetails[driverId] = loc
                    ? { ...existing, latitude: loc.latitude, longitude: loc.longitude }
                    : existing;
            }

            return updatedDetails;
        });
    }, [driverLocations]);


    useEffect(() => {
        // Initial load
        loadGeoCardDetails();

        // Set interval to refresh every 3 minutes
        const intervalId = setInterval(() => {
            loadGeoCardDetails();
        }, 1 * 60 * 1000); // 3 minutes

        // Cleanup interval on unmount
        return () => clearInterval(intervalId);
    }, [user?.userId]);

    useEffect(() => {
        const connection = new HubConnectionBuilder()
            .withUrl(`${SERVERDriverlocationHub}`) // <<--- No /negotiate
            .withAutomaticReconnect()
            .configureLogging(LogLevel.Information)
            .build();

        connection
            .start()
            .then(() => {
                console.log("Connected to SignalR Hub");

                connection.on("ReceiveLocation", (driverId: number, latitude: number, longitude: number) => {
                    setDriverLocations(prev => ({
                        ...prev,
                        [driverId]: { driverId, latitude, longitude }
                    }));
                });
            })
            .catch(error => {
                console.error("SignalR connection error:", error);
            });

        return () => {
            connection.stop();
        };
    }, []);


    return (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <MapContainer center={[21.1458, 79.0882]} zoom={11} style={{ height: "600px", width: "100%" }}>
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution="&copy; OpenStreetMap contributors"
                />
                {Object.entries(geoCardDetails).map(([driverId, loc]) => {
                    const lat = loc.latitude ?? loc.addressDetails?.latitude;
                    const lng = loc.longitude ?? loc.addressDetails?.longitude;

                    // Don't render if lat/lng is not available
                    if (!lat || !lng) return null;

                    return (
                        <Marker
                            key={driverId}
                            position={[lat, lng]}
                            icon={vehicleIcon}
                        >
                            <Popup>
                                <div style={{ minWidth: "200px" }}>
                                    <strong>Pickup Number:</strong> {loc.pickupNumber}<br />
                                    <strong>Driver:</strong> {loc.driverName}<br />
                                    <strong>Vehicle:</strong> {loc.vehicleNumber}<br />
                                    <strong>Address:</strong> {loc.address ?? formatAddress(loc.addressDetails)}
                                </div>
                            </Popup>
                            <Tooltip direction="top" offset={[0, -10]} opacity={1} permanent>
                                {loc.driverName} - {loc.vehicleNumber}
                            </Tooltip>
                        </Marker>
                    );
                })}
            </MapContainer>
        </div>
    );
};

export default DriverListMap;
