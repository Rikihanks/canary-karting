import React, { useRef, useEffect, useState } from 'react';
import html2canvas from 'html2canvas';
import { DEFAULT_PILOT_PHOTO } from '../services/data';
import './DOTDStoryShare.css';

const LOGO_SRC = `${import.meta.env.BASE_URL}icons/new-logo.jpeg`;
const CHECKER_COLS = 15;
const CHECKER_CELLS = Array.from({ length: CHECKER_COLS * 2 }, (_, i) => {
    const row = Math.floor(i / CHECKER_COLS);
    const col = i % CHECKER_COLS;
    return (row + col) % 2 === 0;
});

const waitForImages = (root) => Promise.all(
    Array.from(root.querySelectorAll('img')).map(img => (
        img.complete ? Promise.resolve() : new Promise(resolve => {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', resolve, { once: true });
        })
    ))
);

// html2canvas no soporta object-fit: calculamos el recorte tipo "cover" a mano.
const coverStyle = (dims, boxW, boxH, alignTop) => {
    if (!dims) return { position: 'absolute', left: 0, top: 0, width: boxW, height: boxH, opacity: 0 };
    const scale = Math.max(boxW / dims.w, boxH / dims.h);
    const width = Math.round(dims.w * scale);
    const height = Math.round(dims.h * scale);
    return {
        position: 'absolute',
        width,
        height,
        left: Math.round((boxW - width) / 2),
        top: alignTop ? 0 : Math.round((boxH - height) / 2),
        maxWidth: 'none',
        maxHeight: 'none',
    };
};

const DOTDStoryShare = ({ winner, division, totalVotes, onClose }) => {
    const captureRef = useRef(null);
    const [file, setFile] = useState(null);
    const [status, setStatus] = useState('generating'); // generating | ready | error
    const [photo, setPhoto] = useState({ dims: null, done: false });

    const photoUrl = winner.photo || DEFAULT_PILOT_PHOTO;
    const handlePhotoLoad = (e) => {
        const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
        setPhoto(prev => (prev.done ? prev : { dims: { w, h }, done: true }));
    };
    const handlePhotoError = () => {
        setPhoto(prev => (prev.done ? prev : { dims: null, done: true }));
    };

    useEffect(() => {
        if (!photo.done) return undefined;
        let cancelled = false;
        const generate = async () => {
            try {
                await waitForImages(captureRef.current);
                await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
                if (document.fonts?.ready) await document.fonts.ready;
                await new Promise(r => setTimeout(r, 300));
                const canvas = await html2canvas(captureRef.current, {
                    useCORS: true,
                    backgroundColor: '#04060b',
                    scale: 1080 / 450,
                    logging: false,
                    width: 450,
                    height: 800,
                    windowWidth: 450,
                    windowHeight: 800,
                    onclone: (doc) => {
                        const el = doc.querySelector('[data-dotd-capture="true"]');
                        if (el) {
                            el.style.position = 'fixed';
                            el.style.top = '0';
                            el.style.left = '0';
                        }
                    }
                });
                const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png', 1));
                if (!blob) throw new Error('blob');
                if (cancelled) return;
                setFile(new File([blob], `ck-piloto-del-dia-${winner.driver.replace(/\s+/g, '-')}.png`, { type: 'image/png' }));
                setStatus('ready');
            } catch {
                if (!cancelled) setStatus('error');
            }
        };
        generate();
        return () => { cancelled = true; };
    }, [winner, photo.done]);

    const handleShare = async () => {
        if (!file) return;
        if (navigator.canShare?.({ files: [file] })) {
            try {
                await navigator.share({ files: [file], title: 'Piloto del día' });
            } catch (err) {
                if (err?.name !== 'AbortError') setStatus('error');
            }
            return;
        }
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        a.click();
        URL.revokeObjectURL(url);
    };

    const votePercentage = totalVotes > 0 ? ((winner.votes / totalVotes) * 100).toFixed(0) : 0;
    const dateText = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });

    const renderTemplate = (isCapture) => (
        <div
            className={`dotd-story-template${isCapture ? ' is-capture' : ''}`}
            ref={isCapture ? captureRef : undefined}
            data-dotd-capture={isCapture ? 'true' : undefined}
            aria-hidden={isCapture ? 'true' : undefined}
        >
            <div className="dotd-story-bg-wrapper">
                <div className="dotd-story-bg">
                    <img
                        src={photoUrl}
                        alt=""
                        crossOrigin="anonymous"
                        className="dotd-story-bg-img"
                        style={coverStyle(photo.dims, 540, 960, false)}
                    />
                </div>
                <div className="dotd-story-overlay" />
            </div>

            <div className="dotd-story-tricolor"><span /><span /><span /></div>
            <div className="dotd-story-checker">
                {CHECKER_CELLS.map((on, i) => <span key={i} className={on ? 'on' : ''} />)}
            </div>

            <div className="dotd-story-content">
                <div className="dotd-story-logo-chip">
                    <img src={LOGO_SRC} alt="Canary Karting" className="dotd-story-logo" />
                </div>

                <div className="dotd-story-badge">
                    <i className="fa-solid fa-trophy"></i>
                    PILOTO DEL DÍA
                </div>

                <div className="dotd-story-image-card">
                    <div className="dotd-story-photo-wrapper">
                        <div className="dotd-story-photo">
                            <img
                                src={photoUrl}
                                alt={winner.driver}
                                crossOrigin="anonymous"
                                className="dotd-story-photo-img"
                                onLoad={handlePhotoLoad}
                                onError={handlePhotoError}
                                style={coverStyle(photo.dims, 164, 164, true)}
                            />
                        </div>
                        <div className="dotd-story-crown-absolute">
                            <i className="fa-solid fa-crown"></i>
                        </div>
                    </div>

                    <div className="dotd-title-container">
                        <div className="dotd-story-name">{winner.driver}</div>
                        <div className="dotd-story-team">{winner.team || 'INDEPENDIENTE'}</div>
                    </div>

                    <div className="dotd-story-stats-grid">
                        <div className="dotd-story-stat-box">
                            <span className="dotd-story-stat-val">{votePercentage}%</span>
                            <span className="dotd-story-stat-lbl">DE LOS VOTOS</span>
                        </div>
                        <div className="dotd-story-stat-box">
                            <span className="dotd-story-stat-val is-white">{division}ª</span>
                            <span className="dotd-story-stat-lbl">DIVISIÓN</span>
                        </div>
                    </div>
                </div>

                <div className="dotd-story-footer">
                    <div className="dotd-story-date">{dateText}</div>
                </div>
            </div>

            <div className="dotd-story-tricolor is-bottom"><span /><span /><span /></div>
        </div>
    );

    return (
        <div className="dotd-share-modal" role="dialog" aria-modal="true" aria-label="Compartir piloto del día" onClick={onClose}>
            <div className="dotd-share-panel" onClick={e => e.stopPropagation()}>
                <div className="dotd-share-panel-tricolor" aria-hidden="true" />
                <button type="button" className="dotd-share-close" aria-label="Cerrar" onClick={onClose}>
                    <i className="fa-solid fa-xmark"></i>
                </button>
                <div className="dotd-share-heading">Compartir en Instagram</div>

                <div className="dotd-share-preview">
                    <div className="dotd-share-preview-inner">
                        {renderTemplate(false)}
                    </div>
                </div>

                <button type="button" className="dotd-share-action" onClick={handleShare} disabled={!file}>
                    {file
                        ? <><i className="fa-brands fa-instagram"></i> Compartir</>
                        : <><i className="fa-solid fa-spinner fa-spin"></i> Preparando imagen…</>}
                </button>
                {status === 'error' && (
                    <p className="dotd-share-error">No se pudo preparar o compartir la imagen. Inténtalo de nuevo.</p>
                )}
                <p className="dotd-share-hint">En el móvil, elige Instagram y después «Historia».</p>
            </div>
            {renderTemplate(true)}
        </div>
    );
};

export default DOTDStoryShare;
