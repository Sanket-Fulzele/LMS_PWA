

import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix default icon issue in Leaflet
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { APIs } from '../services/HttpService';
import { IDriverLocation } from '../interfaces/DriverLocation';

interface Location {
  driverId: number;
  latitude: number;
  longitude: number;
}

export const driverPathsArray: Record<string, Location[]> = {
  driver1: [
    { driverId: 1, latitude: 21.1458, longitude: 79.0882 },
    { driverId: 1, latitude: 21.1465, longitude: 79.0912 },
    { driverId: 1, latitude: 21.1472, longitude: 79.0938 },
    { driverId: 1, latitude: 21.1480, longitude: 79.0965 },
    { driverId: 1, latitude: 21.1491, longitude: 79.0995 },
    { driverId: 1, latitude: 21.1500, longitude: 79.1020 },
    { driverId: 1, latitude: 21.1512, longitude: 79.1050 },
    { driverId: 1, latitude: 21.1524, longitude: 79.1080 },
    { driverId: 1, latitude: 21.1535, longitude: 79.1105 },
    { driverId: 1, latitude: 21.1547, longitude: 79.1130 },
    { driverId: 1, latitude: 21.1560, longitude: 79.1155 },
    { driverId: 1, latitude: 21.1570, longitude: 79.1180 },
    { driverId: 1, latitude: 21.1575, longitude: 79.1202 },
    { driverId: 1, latitude: 21.1570, longitude: 79.1225 },
    { driverId: 1, latitude: 21.1560, longitude: 79.1250 },
    { driverId: 1, latitude: 21.1550, longitude: 79.1270 },
    { driverId: 1, latitude: 21.1538, longitude: 79.1290 },
    { driverId: 1, latitude: 21.1525, longitude: 79.1305 },
    { driverId: 1, latitude: 21.1512, longitude: 79.1320 },
    { driverId: 1, latitude: 21.1500, longitude: 79.1330 },
  ],
  driver2: [
    { driverId: 2, latitude: 21.1460, longitude: 79.0885 },
    { driverId: 2, latitude: 21.1469, longitude: 79.0914 },
    { driverId: 2, latitude: 21.1477, longitude: 79.0940 },
    { driverId: 2, latitude: 21.1486, longitude: 79.0968 },
    { driverId: 2, latitude: 21.1495, longitude: 79.0996 },
    { driverId: 2, latitude: 21.1503, longitude: 79.1023 },
    { driverId: 2, latitude: 21.1515, longitude: 79.1052 },
    { driverId: 2, latitude: 21.1528, longitude: 79.1082 },
    { driverId: 2, latitude: 21.1538, longitude: 79.1108 },
    { driverId: 2, latitude: 21.1550, longitude: 79.1134 },
    { driverId: 2, latitude: 21.1562, longitude: 79.1160 },
    { driverId: 2, latitude: 21.1572, longitude: 79.1186 },
    { driverId: 2, latitude: 21.1577, longitude: 79.1209 },
    { driverId: 2, latitude: 21.1572, longitude: 79.1232 },
    { driverId: 2, latitude: 21.1562, longitude: 79.1255 },
    { driverId: 2, latitude: 21.1552, longitude: 79.1275 },
    { driverId: 2, latitude: 21.1539, longitude: 79.1295 },
    { driverId: 2, latitude: 21.1527, longitude: 79.1310 },
    { driverId: 2, latitude: 21.1514, longitude: 79.1325 },
    { driverId: 2, latitude: 21.1502, longitude: 79.1335 },
  ],
  driver3: [
    { driverId: 3, latitude: 21.1448, longitude: 79.0878 },
    { driverId: 3, latitude: 21.1457, longitude: 79.0905 },
    { driverId: 3, latitude: 21.1464, longitude: 79.0930 },
    { driverId: 3, latitude: 21.1473, longitude: 79.0958 },
    { driverId: 3, latitude: 21.1483, longitude: 79.0987 },
    { driverId: 3, latitude: 21.1492, longitude: 79.1015 },
    { driverId: 3, latitude: 21.1505, longitude: 79.1044 },
    { driverId: 3, latitude: 21.1517, longitude: 79.1074 },
    { driverId: 3, latitude: 21.1528, longitude: 79.1098 },
    { driverId: 3, latitude: 21.1540, longitude: 79.1125 },
    { driverId: 3, latitude: 21.1553, longitude: 79.1150 },
    { driverId: 3, latitude: 21.1565, longitude: 79.1174 },
    { driverId: 3, latitude: 21.1570, longitude: 79.1197 },
    { driverId: 3, latitude: 21.1565, longitude: 79.1220 },
    { driverId: 3, latitude: 21.1555, longitude: 79.1242 },
    { driverId: 3, latitude: 21.1545, longitude: 79.1262 },
    { driverId: 3, latitude: 21.1530, longitude: 79.1280 },
    { driverId: 3, latitude: 21.1518, longitude: 79.1295 },
    { driverId: 3, latitude: 21.1506, longitude: 79.1310 },
    { driverId: 3, latitude: 21.1495, longitude: 79.1320 },
  ],
  driver4: [
    { driverId: 4, latitude: 21.1450, longitude: 79.0870 },
    { driverId: 4, latitude: 21.1458, longitude: 79.0900 },
    { driverId: 4, latitude: 21.1466, longitude: 79.0925 },
    { driverId: 4, latitude: 21.1475, longitude: 79.0952 },
    { driverId: 4, latitude: 21.1486, longitude: 79.0980 },
    { driverId: 4, latitude: 21.1496, longitude: 79.1008 },
    { driverId: 4, latitude: 21.1509, longitude: 79.1038 },
    { driverId: 4, latitude: 21.1520, longitude: 79.1067 },
    { driverId: 4, latitude: 21.1532, longitude: 79.1094 },
    { driverId: 4, latitude: 21.1544, longitude: 79.1120 },
    { driverId: 4, latitude: 21.1556, longitude: 79.1146 },
    { driverId: 4, latitude: 21.1568, longitude: 79.1171 },
    { driverId: 4, latitude: 21.1572, longitude: 79.1193 },
    { driverId: 4, latitude: 21.1566, longitude: 79.1215 },
    { driverId: 4, latitude: 21.1555, longitude: 79.1238 },
    { driverId: 4, latitude: 21.1544, longitude: 79.1259 },
    { driverId: 4, latitude: 21.1531, longitude: 79.1278 },
    { driverId: 4, latitude: 21.1519, longitude: 79.1292 },
    { driverId: 4, latitude: 21.1507, longitude: 79.1307 },
    { driverId: 4, latitude: 21.1495, longitude: 79.1320 },
  ],
  driver5: [
    { driverId: 5, latitude: 21.1445, longitude: 79.0880 },
    { driverId: 5, latitude: 21.1453, longitude: 79.0910 },
    { driverId: 5, latitude: 21.1461, longitude: 79.0935 },
    { driverId: 5, latitude: 21.1470, longitude: 79.0962 },
    { driverId: 5, latitude: 21.1480, longitude: 79.0990 },
    { driverId: 5, latitude: 21.1490, longitude: 79.1018 },
    { driverId: 5, latitude: 21.1503, longitude: 79.1046 },
    { driverId: 5, latitude: 21.1515, longitude: 79.1074 },
    { driverId: 5, latitude: 21.1527, longitude: 79.1100 },
    { driverId: 5, latitude: 21.1539, longitude: 79.1127 },
    { driverId: 5, latitude: 21.1551, longitude: 79.1153 },
    { driverId: 5, latitude: 21.1562, longitude: 79.1178 },
    { driverId: 5, latitude: 21.1567, longitude: 79.1201 },
    { driverId: 5, latitude: 21.1562, longitude: 79.1223 },
    { driverId: 5, latitude: 21.1552, longitude: 79.1245 },
    { driverId: 5, latitude: 21.1541, longitude: 79.1265 },
    { driverId: 5, latitude: 21.1528, longitude: 79.1283 },
    { driverId: 5, latitude: 21.1516, longitude: 79.1298 },
    { driverId: 5, latitude: 21.1504, longitude: 79.1313 },
    { driverId: 5, latitude: 21.1492, longitude: 79.1325 },
  ],
};

const TOTAL_STEPS = 20;
const BASE_LAT = 21.1458;
const BASE_LNG = 79.0882;

const generateDriverPaths = (driverCount: number): Record<number, Location[]> => {
  const paths: Record<number, Location[]> = {};

  for (let driverId = 1; driverId <= driverCount; driverId++) {
    const offsetLat = driverId * 0.001;
    const offsetLng = driverId * 0.001;

    const path: Location[] = [];
    for (let i = 0; i < TOTAL_STEPS; i++) {
      path.push({
        driverId,
        latitude: BASE_LAT + offsetLat + i * 0.001,
        longitude: BASE_LNG + offsetLng + i * 0.001,
      });
    }

    paths[driverId] = path;
  }

  return paths;
};

const DriverSimulation: React.FC = () => {
  const [driverCount, setDriverCount] = useState(5);
  const [step, setStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [driverPaths, setDriverPaths] = useState(generateDriverPaths(5));
  const [locations, setLocations] = useState<Location[]>([]);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startSimulation = () => {
    if (intervalRef.current) return; // Already running
    setIsRunning(true);

    intervalRef.current = setInterval(() => {
      setStep((prevStep) => {
        const newStep = (prevStep + 1) % TOTAL_STEPS;

        const newLocations = Object.values(driverPaths).map(
          (path) => path[newStep]
        );

        setLocations(newLocations);

        // Call the async function outside
        sendLocationsToAPI(newLocations);

        return newStep;
      });
    }, 3000);
  };

  // Async function to send data
  const sendLocationsToAPI = async (locations: IDriverLocation[]) => {
    try {
      console.log('Sending to API:', locations);
      await APIs.driverlocation.updateBulk(locations);
    } catch (err) {
      console.error('Failed to send driver locations:', err);
    }
  };

  const stopSimulation = () => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const resetDrivers = (count: number) => {
    stopSimulation();
    setDriverCount(count);
    setStep(0);
    setDriverPaths(generateDriverPaths(count));
    setLocations([]);
  };

  useEffect(() => {
    return () => {
      stopSimulation();
    };
  }, []);

  return (
    <div>
      <h2>Driver Simulation</h2>
      <div style={{ marginBottom: 10 }}>
        <label>Number of Drivers: </label>
        <input
          type="number"
          min={1}
          max={20}
          value={driverCount}
          onChange={(e) => resetDrivers(parseInt(e.target.value))}
        />
        <button onClick={startSimulation} disabled={isRunning}>Start</button>
        <button onClick={stopSimulation} disabled={!isRunning}>Stop</button>
      </div>

      <p>Step: {step + 1} / {TOTAL_STEPS}</p>

    </div>
  );
};

export default DriverSimulation;

