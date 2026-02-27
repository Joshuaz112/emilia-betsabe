// Asegurar que usamos lucide al cargar
document.addEventListener('DOMContentLoaded', () => {
    // 1. Inicializar iconos de Lucide
    lucide.createIcons();

    // 2. Control del scroll (botón de héroe)
    const scrollBtn = document.getElementById('scroll-btn');
    const confirmacionSeccion = document.getElementById('confirmacion');

    scrollBtn.addEventListener('click', () => {
        confirmacionSeccion.scrollIntoView({ behavior: 'smooth' });
    });

    // 3. Control de botones "Voy", "Duda", "No puedo"
    const btnSegments = document.querySelectorAll('.btn-segment');
    const respuestaHidden = document.getElementById('respuesta-hidden');

    btnSegments.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remover clase active de todos
            btnSegments.forEach(b => b.classList.remove('active'));
            // Agregar al presionado
            btn.classList.add('active');

            // Guardar el valor en el input oculto
            respuestaHidden.value = btn.dataset.value;

            // Ocultar error si existía
            document.getElementById('error-message').classList.add('hidden');
        });
    });

    // 4. Temporizador / Cuenta regresiva
    const targetDate = new Date('2026-04-25T12:00:00').getTime();

    const calculateTimeLeft = () => {
        const now = new Date().getTime();
        const difference = targetDate - now;

        if (difference > 0) {
            document.getElementById('dias').innerText = Math.floor(difference / (1000 * 60 * 60 * 24));
            document.getElementById('horas').innerText = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            document.getElementById('minutos').innerText = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
            document.getElementById('segundos').innerText = Math.floor((difference % (1000 * 60)) / 1000);
        }
    };

    calculateTimeLeft(); // Calcular inmediatamente
    setInterval(calculateTimeLeft, 1000); // Actualizar cada segundo

    // 5. Envío de formulario
    const form = document.getElementById('rsvp-form');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.getElementById('btn-text');
    const btnSpinner = document.getElementById('btn-spinner');

    const successMessage = document.getElementById('success-message');
    const errorMessage = document.getElementById('error-message');

    // === URL de tu Google Apps Script ===
    const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbx_NnRKFqf-h3eGT0PjSLztrWzjGV8VZeJc57b0cIwX0KmJEemzo6yFgKe8PBQAKxSR/exec';

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validar que se seleccionó una respuesta
        if (!respuestaHidden.value) {
            errorMessage.classList.remove('hidden');
            return;
        }

        // Obtener datos
        const nombreInput = document.getElementById('nombre').value;
        const data = {
            fecha: new Date().toISOString(),
            nombre: nombreInput.trim(),
            respuesta: respuestaHidden.value
        };

        // UI Loading State
        submitBtn.disabled = true;
        btnText.classList.add('hidden');
        btnSpinner.classList.remove('hidden');

        // Ocultar mensajes previos
        successMessage.classList.add('hidden');
        errorMessage.classList.add('hidden');

        try {
            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors', // Ideal para Apps Script
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8',
                },
                body: JSON.stringify(data),
            });

            // Éxito simulado (ya que no-cors no nos devuelve JSON visible)
            form.reset(); // Limpiar inputs
            btnSegments.forEach(b => b.classList.remove('active')); // Limpiar selección
            respuestaHidden.value = '';

            successMessage.classList.remove('hidden'); // Mostrar mensaje de éxito verde

            // Ocultar mensaje luego de 5 segundos
            setTimeout(() => {
                successMessage.classList.add('hidden');
            }, 5000);

        } catch (error) {
            console.error('Error al enviar:', error);
            alert('Oh no, ocurrió un error. Revisa la conexión o intenta más tarde.');
        } finally {
            // Restaurar estado del botón
            submitBtn.disabled = false;
            btnText.classList.remove('hidden');
            btnSpinner.classList.add('hidden');
        }
    });

    // 6. Efectos Premium: Scroll Reveal
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Seleccionamos elementos clave para animar al hacer scroll
    const sectionsToReveal = document.querySelectorAll('h2, .countdown-container, form, h3, p');
    sectionsToReveal.forEach(el => {
        el.classList.add('reveal');
        revealObserver.observe(el);
    });

    // 7. Reproductor de Música
    const musicBtn = document.getElementById('music-btn');
    const bgMusic = document.getElementById('bg-music');
    let isPlaying = false;

    // Bajar un poco el volumen para ser sutil
    bgMusic.volume = 0.4;

    const toggleMusic = () => {
        if (bgMusic.paused) {
            bgMusic.play();
            musicBtn.classList.remove('paused');
            isPlaying = true;
        } else {
            bgMusic.pause();
            musicBtn.classList.add('paused');
            isPlaying = false;
        }
    };

    if (musicBtn) {
        musicBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Evitar que dispare el listener del body
            toggleMusic();
        });
    }

    // Intentar reproducir automáticamente nada más cargar la página
    const attemptAutoplay = async () => {
        try {
            await bgMusic.play();
            isPlaying = true;
            musicBtn.classList.remove('paused');
        } catch (error) {
            console.log("El navegador bloqueó el Autoplay inmediato por políticas de sonido. Esperando interacción.");
            // Si el navegador lo bloqueó (muy común en Safari/Chrome mobile si no está muteado)
            // entonces sí esperamos al primer tap en la pantalla
            document.body.addEventListener('click', () => {
                if (!isPlaying && bgMusic.paused) {
                    bgMusic.play().then(() => {
                        isPlaying = true;
                        musicBtn.classList.remove('paused');
                    }).catch(e => console.log(e));
                }
            }, { once: true });
        }
    };

    attemptAutoplay();
});
