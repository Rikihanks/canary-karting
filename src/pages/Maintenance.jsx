import React from 'react';
import './Maintenance.css';

const LOGO_URL = `${import.meta.env.BASE_URL}icons/new-logo.jpeg`;

const Maintenance = () => {
    return (
        <div className="maintenance-container">
            <div className="mt-bg" aria-hidden="true">
                <div className="mt-grid" />
                <span className="mt-glow mt-glow-blue" />
                <span className="mt-glow mt-glow-gold" />
                <div className="mt-sweep" />
            </div>

            <main className="mt-content">
                <img className="mt-logo" src={LOGO_URL} alt="Canary Karting" />

                <h1 className="mt-title">Estamos preparando algo... </h1>

                <p className="mt-text">
                    Cosas interesantes están en camino. Estamos afinando los últimos detalles
                    para que esté todo listo. Pronto habrá mas noticias.
                </p>
                <p className="mt-foot">Gracias por la paciencia · Canary Karting</p>
            </main>
        </div>
    );
};

export default Maintenance;
