import { useEffect, useState } from "react";
import { decryptMessage, encryptMessage, getQrCode } from "../api";
import CopyButton from "../components/CopyButton";

function saveBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ChatPage({ token, onSessionExpired }) {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [qrUrl, setQrUrl] = useState("");
  const [qrNote, setQrNote] = useState("");
  const [encryptedInput, setEncryptedInput] = useState("");
  const [keyInput, setKeyInput] = useState("");
  const [decrypted, setDecrypted] = useState(null);
  const [encError, setEncError] = useState("");
  const [decError, setDecError] = useState("");
  const [encLoading, setEncLoading] = useState(false);
  const [decLoading, setDecLoading] = useState(false);

  // Free the QR picture from memory when it is replaced or the page closes
  useEffect(() => {
    return () => {
      if (qrUrl) URL.revokeObjectURL(qrUrl);
    };
  }, [qrUrl]);

  function handleError(err, setError) {
    if (err.status === 403) {
      onSessionExpired();
      return;
    }
    setError(err.message);
  }

  async function handleEncrypt(event) {
    event.preventDefault();
    setEncError("");
    setQrNote("");
    setQrUrl("");
    setResult(null);
    setEncLoading(true);
    try {
      const data = await encryptMessage(token, message);
      setResult(data);
      try {
        const blob = await getQrCode(token, data.sharedKey);
        setQrUrl(URL.createObjectURL(blob));
        if (data.sharedKey.length > 200) {
          setQrNote("This key is long, so the QR code may be hard to scan. Try a shorter message.");
        }
      } catch {
        setQrNote("The QR code could not be created for this key.");
      }
    } catch (err) {
      handleError(err, setEncError);
    } finally {
      setEncLoading(false);
    }
  }

  async function handleDecrypt(event) {
    event.preventDefault();
    setDecError("");
    setDecrypted(null);
    setDecLoading(true);
    try {
      const data = await decryptMessage(token, encryptedInput.trim(), keyInput.trim());
      setDecrypted(data.message);
    } catch (err) {
      handleError(err, setDecError);
    } finally {
      setDecLoading(false);
    }
  }

  function sendToReceiver() {
    if (!result) return;
    setEncryptedInput(result.encryptedMessage);
    setKeyInput(result.sharedKey);
    setDecrypted(null);
    setDecError("");
  }

  async function handleKeyFile(event) {
    const picked = event.target.files[0];
    if (!picked) return;
    try {
      setKeyInput((await picked.text()).trim());
      setDecError("");
    } catch {
      setDecError("Could not read the key file.");
    }
  }

  const keptPercent = result ? Math.round((result.siftedKeyBits / result.qubitsSent) * 100) : 0;

  return (
    <div>
      <details className="explain">
        <summary>How does the key get made?</summary>
        <ol>
          <li>For each round, Alice picks a random bit and a random basis (+ or ×).</li>
          <li>Bob measures it with his own random basis.</li>
          <li>When both bases match, Bob reads the bit correctly. When they differ, his result is a guess.</li>
          <li>Alice and Bob compare bases only, keep the matching rounds, and drop the rest.</li>
          <li>The kept bits are the key. The message is XOR-ed with it, then written as Base64.</li>
        </ol>
      </details>

      <div className="duo">
        <section className="panel">
          <header className="panel-head">
            <h2>Sender</h2>
            <p>Alice writes a message and gets an encrypted copy, a key and a QR code.</p>
          </header>

          <form onSubmit={handleEncrypt}>
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              rows={4}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <p className="help">{message.length} of 1000 characters.</p>
            <button className="btn btn-primary" type="submit" disabled={encLoading}>
              {encLoading && <span className="spinner" aria-hidden="true" />}
              {encLoading ? "Encrypting" : "Encrypt message"}
            </button>
          </form>

          {encError && (
            <div className="alert alert-error" role="alert">
              {encError}
            </div>
          )}

          {result ? (
            <div className="result">
              <div className="field">
                <div className="field-head">
                  <span>Encrypted message</span>
                  <CopyButton text={result.encryptedMessage} />
                </div>
                <div className="code">{result.encryptedMessage}</div>
              </div>

              <div className="field">
                <div className="field-head">
                  <span>Shared key</span>
                  <CopyButton text={result.sharedKey} />
                </div>
                <div className="code key">{result.sharedKey}</div>
              </div>

              <div className="sift">
                <div
                  className="sift-bar"
                  role="img"
                  aria-label={`${result.siftedKeyBits} of ${result.qubitsSent} rounds kept`}
                >
                  <span style={{ width: `${keptPercent}%` }} />
                </div>
                <p>
                  {result.siftedKeyBits} of {result.qubitsSent} rounds kept ({keptPercent}%). Rounds
                  where Alice and Bob used different bases were dropped.
                </p>
              </div>

              {qrUrl && (
                <figure className="qr">
                  <img src={qrUrl} alt="QR code of the shared key" />
                  <figcaption>Scan to read the key</figcaption>
                </figure>
              )}
              {qrNote && <p className="note">{qrNote}</p>}

              <div className="actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() =>
                    saveBlob(new Blob([result.sharedKey], { type: "text/plain" }), "qkd-key.txt")
                  }
                >
                  Download key file
                </button>
                {qrUrl && (
                  <a className="btn btn-ghost" href={qrUrl} download="qkd-key-qr.png">
                    Download QR code
                  </a>
                )}
                <button type="button" className="btn btn-ghost" onClick={sendToReceiver}>
                  Fill the receiver fields
                </button>
              </div>
            </div>
          ) : (
            <p className="empty">The encrypted message, key and QR code will appear here.</p>
          )}
        </section>

        <section className="panel">
          <header className="panel-head">
            <h2>Receiver</h2>
            <p>Bob pastes the encrypted message and the key to read the original text.</p>
          </header>

          <form onSubmit={handleDecrypt}>
            <label htmlFor="encrypted">Encrypted message</label>
            <textarea
              id="encrypted"
              rows={3}
              value={encryptedInput}
              onChange={(e) => setEncryptedInput(e.target.value)}
              required
            />

            <label htmlFor="key">Shared key</label>
            <input id="key" value={keyInput} onChange={(e) => setKeyInput(e.target.value)} required />

            <label className="drop drop-small" htmlFor="keyfile">
              <span className="drop-title">Or load the key from a file</span>
              <input id="keyfile" type="file" accept=".txt,text/plain" onChange={handleKeyFile} />
            </label>

            <button className="btn btn-primary" type="submit" disabled={decLoading}>
              {decLoading && <span className="spinner" aria-hidden="true" />}
              {decLoading ? "Decrypting" : "Decrypt message"}
            </button>
          </form>

          {decError && (
            <div className="alert alert-error" role="alert">
              {decError}
            </div>
          )}

          {decrypted !== null ? (
            <div className="result">
              <div className="field">
                <div className="field-head">
                  <span>Decrypted message</span>
                  <CopyButton text={decrypted} />
                </div>
                <div className="code plain">{decrypted}</div>
              </div>
            </div>
          ) : (
            <p className="empty">With the right key, the original message appears here.</p>
          )}
        </section>
      </div>
    </div>
  );
}