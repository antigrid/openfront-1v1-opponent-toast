// ==UserScript==
// @name         OpenFront.io - 1v1 Opponent Toast
// @namespace    https://github.com/antigrid/openfront-1v1-opponent-toast
// @version      0.0.1
// @description  Shows the opponent nickname when a 1v1 game starts
// @author       antigrid (Discord: webdev.js)
// @match        https://*.openfront.io/*
// @match        https://*.openfront.dev/*
// @icon         https://cdnjs.cloudflare.com/ajax/libs/twemoji/16.0.1/svg/2694.svg
// @grant        none
// @license      MIT
// @homepageURL  https://github.com/antigrid/openfront-1v1-opponent-toast
// @supportURL   https://github.com/antigrid/openfront-1v1-opponent-toast/issues
// @updateURL    https://raw.githubusercontent.com/antigrid/openfront-1v1-opponent-toast/main/openfront-1v1-opponent-toast.user.js
// @downloadURL  https://raw.githubusercontent.com/antigrid/openfront-1v1-opponent-toast/main/openfront-1v1-opponent-toast.user.js
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  const CONFIG = {
    pollIntervalMs: 200,
    toastDurationMs: 25000,
    toastId: "ofio-1v1-opponent-toast",
    styleId: "ofio-1v1-opponent-toast-style",
  };

  let shown = false;
  let pollId = null;

  function waitForElement(selector) {
    return new Promise((resolve) => {
      const el = document.querySelector(selector);
      if (el) {
        resolve(el);
        return;
      }

      const observer = new MutationObserver((_, obs) => {
        const found = document.querySelector(selector);
        if (found) {
          obs.disconnect();
          resolve(found);
        }
      });

      observer.observe(document.body, { childList: true, subtree: true });
    });
  }

  function waitForGame(controlPanel) {
    return new Promise((resolve) => {
      if (controlPanel.game) {
        resolve(controlPanel.game);
        return;
      }

      const check = setInterval(() => {
        if (controlPanel.game) {
          clearInterval(check);
          resolve(controlPanel.game);
        }
      }, 50);
    });
  }

  function ensureStyles() {
    if (document.getElementById(CONFIG.styleId)) return;

    const style = document.createElement("style");
    style.id = CONFIG.styleId;
    style.textContent = `
      @keyframes ofioToastPop {
        0% {
        opacity: 0;
        transform: translateY(12px) scale(0.97);
        }
        60% {
        opacity: 1;
        transform: translateY(0) scale(1.03);
        }
        100% {
        opacity: 1;
        transform: translateY(0) scale(1);
        }
      }

      @keyframes ofioToastGlow {
        0% {
        box-shadow:
            0 10px 26px rgba(0, 0, 0, 0.5),
            0 0 0 rgba(253, 200, 0, 0);
        }
        100% {
        box-shadow:
            0 14px 34px rgba(0, 0, 0, 0.6),
            0 0 24px rgba(253, 200, 0, 0.45);
        }
      }

      #${CONFIG.toastId} {
        position: fixed;
        right: 18px;
        bottom: 18px;

        background: #202934;
        color: #ffffff;

        border: 1px solid rgba(253, 200, 0, 0.75);
        border-radius: 10px;

        padding: 12px 16px;
        font-family: "Segoe UI", Tahoma, sans-serif;
        font-size: 14px;
        letter-spacing: 0.2px;

        z-index: 20000;
        opacity: 0;
        transition: opacity 0.2s ease;
        pointer-events: none;

        max-width: min(70vw, 360px);
        text-align: left;

        backdrop-filter: blur(2px);
      }

      #${CONFIG.toastId}.visible {
        opacity: 1;
        animation:
        ofioToastPop 0.32s ease-out,
        ofioToastGlow 1s ease-in-out 0s 5 alternate;
      }

      /* Opponent nickname emphasis */
      #${CONFIG.toastId} .opponent {
        font-weight: 700;
        color: #ffffff;
      }
    `;

    document.head.appendChild(style);
  }

  function showToast(opponentName) {
    ensureStyles();

    let toast = document.getElementById(CONFIG.toastId);
    if (!toast) {
      toast = document.createElement("div");
      toast.id = CONFIG.toastId;
      document.body.appendChild(toast);
    }

    toast.textContent = "";
    const label = document.createElement("span");
    label.textContent = "Opponent: ";
    const nameSpan = document.createElement("span");
    nameSpan.className = "opponent";
    nameSpan.textContent = opponentName;
    toast.append(label, nameSpan);
    requestAnimationFrame(() => {
      toast.classList.add("visible");
    });

    setTimeout(() => {
      toast.classList.remove("visible");
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, CONFIG.toastDurationMs);
  }

  function getClientId(game) {
    return game?.myClientID?.() ?? game?._myClientID ?? null;
  }

  function isOneVOne(game) {
    const cfg = game?.config?.();
    const gameCfg = cfg?.gameConfig?.() ?? cfg?.gameConfig ?? null;

    if (!gameCfg) return false;

    if (gameCfg.rankedType === "1v1") return true;
    if (gameCfg.maxPlayers === 2) return true;

    return false;
  }

  function getPlayerName(player) {
    if (player?.displayName) {
      const name = typeof player.displayName === "function" ? player.displayName() : player.displayName;
      if (name) return name;
    }
    if (player?.name) {
      const name = typeof player.name === "function" ? player.name() : player.name;
      if (name) return name;
    }
    return "Opponent";
  }

  function getPlayerClientId(player) {
    if (!player) return null;
    if (typeof player.clientID === "function") return player.clientID();
    if (player.clientID) return player.clientID;
    return null;
  }

  function findOpponent(game) {
    const players = game?.players?.() ?? [];
    if (!players.length) return null;

    const myPlayer = game?.myPlayer?.() ?? null;
    const myClientId = getClientId(game);

    return (
      players.find((p) => {
        if (myPlayer) {
          if (typeof p.isMe === "function" && p.isMe()) return false;
          if (typeof p.id === "function" && typeof myPlayer.id === "function" && p.id() === myPlayer.id()) {
            return false;
          }
          if (
            typeof p.smallID === "function" &&
            typeof myPlayer.smallID === "function" &&
            p.smallID() === myPlayer.smallID()
          ) {
            return false;
          }
        }

        if (myClientId) {
          const clientId = getPlayerClientId(p);
          if (clientId && clientId === myClientId) return false;
        }

        return true;
      }) ?? null
    );
  }

  function tryShowOpponent(game) {
    if (shown) return;

    if (!isOneVOne(game)) {
      stopPolling();
      return;
    }

    const opponent = findOpponent(game);
    if (!opponent) return;

    const opponentName = getPlayerName(opponent);
    if (!opponentName) return;

    shown = true;
    stopPolling();
    showToast(opponentName);
  }

  function stopPolling() {
    if (pollId !== null) {
      clearInterval(pollId);
      pollId = null;
    }
  }

  async function init() {
    try {
      const controlPanel = await waitForElement("control-panel");
      const game = await waitForGame(controlPanel);

      pollId = setInterval(() => tryShowOpponent(game), CONFIG.pollIntervalMs);
    } catch (e) {
      console.error("[1v1 Opponent Toast] Init failed:", e);
    }
  }

  init();
})();
