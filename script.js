"use strict";
const $=id=>document.getElementById(id);
let memory = {};
function get(k) {
    try {
        return localStorage.getItem(k)
    } catch {
        return memory[k]??null
    }
}

function set(k,v) {
    try {
        localStorage.setItem(k,v)
    } catch {
        memory[k]=v
    }
}

// WARENKORB UND BESTELLUNG
const cartKey="farn-cart",consentKey="farn-consent";
function render() {
    if(!$('items'))return;
    const has=get(cartKey)==='1';
    $('items').textContent=has?'1 × Farnlumia Standard-Edition – 19,90 €':'Dein Warenkorb ist leer.';
    $('total').textContent=has?'Gesamt inkl. USt.: 19,90 €':'Gesamt: 0,00 €';
    $('remove').disabled=!has;
    $('order').disabled=!has;
}

document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=> {
    set(cartKey,'1');
    $('cartstatus').textContent='Farnlumia liegt jetzt im Warenkorb. Pro Bestellung ist eine Lizenz vorgesehen.'
}));
$('remove')?.addEventListener('click',()=> {
    set(cartKey,'0');
    render();
    $('notice').textContent='Spiel entfernt.'
});
$('checkout')?.addEventListener('submit',e=> {
    e.preventDefault();
    if(get(cartKey)!=='1')return;
    const early=$('early').checked;
    set(cartKey,'0');
    e.target.reset();
    render();
    $('result').textContent='Bestellübersicht abgeschlossen. Der Zahlungsservice ist derzeit nicht verfügbar. Keine Abbuchung. '+(early?'Sofortige Bereitstellung ausgewählt.':'Bereitstellung nach Rücktrittsfrist ausgewählt.');
    $('result').setAttribute('tabindex','-1');
    $('result').focus()
});

// KONTAKT- UND RÜCKTRITTSFORMULAR
document.querySelectorAll('form[data-local-form]').forEach(f=>f.addEventListener('submit',e=> {
    e.preventDefault();
    f.reset();
    f.querySelector('[data-result]').textContent='Der Versandservice ist derzeit nicht verfügbar. Es wurden keine Daten versendet.'
}));

// KLANGMARKE
let audio;
document.querySelectorAll('[data-sound]').forEach(b=>b.addEventListener('click',async()=> {
    try {
        if(!audio)audio=new Audio('assets/sound.wav');
        audio.currentTime=0;
        await audio.play();
        $('notice').textContent='Klanglogo wird abgespielt.'
    } catch {
        $('notice').textContent='Ton konnte nicht abgespielt werden.'
    }
}));

// DATENSCHUTZEINSTELLUNGEN
const consent=$('consent');
let opener;
function show(b) {
    opener=b;
    consent.hidden=false;
    $('reject').focus()
}

function choose(v) {
    set(consentKey,v);
    consent.hidden=true;
    $('notice').textContent='Datenschutzauswahl gespeichert.';
    if(opener)opener.focus();
    else $('privacy').focus()
}

$('privacy').addEventListener('click',()=>show($('privacy')));
$('resetprivacy')?.addEventListener('click',()=>show($('resetprivacy')));
$('reject').addEventListener('click',()=>choose('necessary'));
$('accept').addEventListener('click',()=>choose('optional'));
if(!get(consentKey))consent.hidden=false;
render();

// BEWEGUNGSMARKE
const motionButton=$('motion-play');
motionButton?.addEventListener('click',()=> {
    const stage=$('motion-stage');
    stage.classList.remove('playing');
    void stage.offsetWidth;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        $('motion-status').textContent='Statische Ansicht entsprechend deiner Bewegungseinstellungen.';
        return;
    }stage.classList.add('playing');
    $('motion-status').textContent='Die Bewegungsmarke wird abgespielt.';
});
$('motion-stage')?.addEventListener('animationend',e=> {
    if(e.animationName==='farn-flight')$('motion-status').textContent='Animation beendet.';
});
