import React from 'react';
import { useConfig } from '../context/ConfigContext';
import Maintenance from '../pages/Maintenance';

const MaintenanceGuard = ({ children }) => {
    const { mantenimiento, loading } = useConfig();

    // Previsualización local: ?maintenance=1 o
    // localStorage.setItem('ck_maintenance_preview','1')
    let previewRequested = false;
    try {
        const params = new URLSearchParams(window.location.search);
        previewRequested = params.get('maintenance') === '1'
            || window.localStorage.getItem('ck_maintenance_preview') === '1';
    } catch {
        previewRequested = false;
    }

    if (previewRequested) return <Maintenance />;

    if (loading) return null;

    const isMaintenanceBypass =
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname === 'rikihanks.github.io';

    if (mantenimiento && !isMaintenanceBypass) {
        return <Maintenance />;
    }

    return children;
};

export default MaintenanceGuard;
