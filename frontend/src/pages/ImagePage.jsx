import { useEffect, useState } from "react";
import { decryptImage, encryptImage } from "../api";
import CopyButton from "../components/CopyButton";

// Keys longer than this are not shown in a text box (the browser would freeze)
const BIG_KEY = 5000;

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.readAsDataURL(file);
  });
}

function base64ToBlob(base64, type) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type });
}

function saveBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ImagePage({ token, onSessionExpired }) {
  const [file, setFile] = useState(null);
  const [originalUrl, setOriginalUrl] = useState("");
  const [encResult, setEncResult] = useState(null);
  const [encryptedUrl, setEncryptedUrl] = useState("");
  const [encryptedB64, setEncryptedB64] = useState("");
  const [encryptedName, setEncryptedName] = useState("");
  const [keyInput, setKeyInput] = useState("");
  const [decryptedUrl, setDecryptedUrl] = useState("");
  const [encError, setEncError] = useState("");
  const [decError, setDecError] = useState("");
  const [encLoading, setEncLoading] = useState(false);
  const [decLoading, setDecLoading] = useState(false);

  // Free picture memory when a picture is replaced or the page closes
  useEffect(() => {
    return () => {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
    };
  }, [originalUrl]);

  useEffect(() => {
    return () => {
      if (encryptedUrl) URL.revokeObjectURL(encryptedUrl);
    };
  }, [encryptedUrl]);

  useEffect(() => {
    return () => {
      if (decryptedUrl) URL.revokeObjectURL(decryptedUrl);
    };
  }, [decryptedUrl]);

  function handleError(err, setError, message400) {
    if (err.status === 403) {
      onSessionExpired();
      return;
    }
    if (err.status === 400 && message400) {
      setError(message400);
      return;
    }
    setError(err.message);
  }

  function handlePick(event) {
    const picked = event.target.files[0];
    setFile(picked || null);
    setOriginalUrl(picked ? URL.createObjectURL(picked) : "");
    setEncResult(null);
    setEncryptedUrl("");
    setEncError("");
  }

  async function handleEncrypt(event) {
    event.preventDefault();
    setEncError("");
    if (!file) {
      setEncError("Choose a picture first.");
      return;
    }
    setEncLoading(true);
    try {
      const data = await encryptImage(token, file);
      setEncResult(data);
      setEncryptedUrl(URL.createObjectURL(base64ToBlob(data.encryptedImage, "image/png")));
    } catch (err) {
      handleError(err, setEncError, "The picture was rejected. Use a PNG, JPEG, WebP, BMP or GIF file.");
    } finally {
      setEncLoading(false);
    }
  }

  function sendToReceiver() {
    if (!encResult) return;
    setEncryptedB64(encResult.encryptedImage);
    setEncryptedName("the encrypted picture from the sender");
    setKeyInput(encResult.sharedKey);
    setDecError("");
  }

  async function handleEncryptedFile(event) {
    const picked = event.target.files[0];
    if (!picked) return;
    try {
      setEncryptedB64(await fileToBase64(picked));
      setEncryptedName(picked.name);
      setDecError("");
    } catch (err) {
      setDecError(err.message);
    }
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

  async function handleDecrypt(event) {
    event.preventDefault();
    setDecError("");
    setDecryptedUrl("");
    if (!encryptedB64) {
      setDecError("Choose the encrypted picture first.");
      return;
    }
    if (!keyInput.trim()) {
      setDecError("Enter the key or load it from a file.");
      return;
    }
    setDecLoading(true);
    try {
      const blob = await decryptImage(token, encryptedB64, keyInput.trim());
      setDecryptedUrl(URL.createObjectURL(blob));
    } catch (err) {
      handleError(
        err,
        setDecError,
        "Decryption failed. Use the encrypted PNG made by this app and the key that came with it."
      );
    } finally {
      setDecLoading(false);
    }
  }

  const bigKeyLoaded = keyInput.length > BIG_KEY;

  return (
    <div className="duo">
      <section className="panel">
        <header className="panel-head">
          <h2>Sender</h2>
          <p>Alice picks a picture and gets an encrypted copy and a key.</p>
        </header>

        <form onSubmit={handleEncrypt}>
          <label className="drop" htmlFor="picture">
            <span className="drop-title">{file ? file.name : "Choose a picture"}</span>
            <span className="drop-sub">
              PNG, JPEG, WebP, BMP or GIF. Pictures over about 2 million pixels are resized first.
            </span>
            <input id="picture" type="file" accept="image/*" onChange={handlePick} />
          </label>

          <button className="btn btn-primary" type="submit" disabled={encLoading}>
            {encLoading && <span className="spinner" aria-hidden="true" />}
            {encLoading ? "Encrypting" : "Encrypt picture"}
          </button>
        </form>

        {encError && (
          <div className="alert alert-error" role="alert">
            {encError}
          </div>
        )}

        {originalUrl && (
          <div className="images">
            <figure>
              <img className="preview" src={originalUrl} alt="Original" />
              <figcaption>Original</figcaption>
            </figure>
            {encResult && encryptedUrl && (
              <figure>
                <img className="preview" src={encryptedUrl} alt="Encrypted" />
                <figcaption>
                  Encrypted, {encResult.width} x {encResult.height}
                </figcaption>
              </figure>
            )}
          </div>
        )}

        {encResult ? (
          <div className="result">
            <div className="field">
              <div className="field-head">
                <span>Key, {encResult.sharedKey.length.toLocaleString()} characters</span>
                <CopyButton text={encResult.sharedKey} label="Copy key" />
              </div>
              <div className="code key">
                {encResult.sharedKey.length > BIG_KEY
                  ? "This key is too long to show. Copy it or download it as a file."
                  : encResult.sharedKey}
              </div>
            </div>

            <div className="actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() =>
                  saveBlob(new Blob([encResult.sharedKey], { type: "text/plain" }), "qkd-key.txt")
                }
              >
                Download key file
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() =>
                  saveBlob(base64ToBlob(encResult.encryptedImage, "image/png"), "encrypted.png")
                }
              >
                Download encrypted picture
              </button>
              <button type="button" className="btn btn-ghost" onClick={sendToReceiver}>
                Fill the receiver fields
              </button>
            </div>
          </div>
        ) : (
          !originalUrl && <p className="empty">Your picture, its encrypted copy and the key will appear here.</p>
        )}
      </section>

      <section className="panel">
        <header className="panel-head">
          <h2>Receiver</h2>
          <p>Bob loads the encrypted picture and the key to get the original back.</p>
        </header>

        <form onSubmit={handleDecrypt}>
          <label className="drop" htmlFor="encfile">
            <span className="drop-title">{encryptedName || "Choose the encrypted picture"}</span>
            <span className="drop-sub">The PNG file made by this app.</span>
            <input id="encfile" type="file" accept="image/png" onChange={handleEncryptedFile} />
          </label>

          <label htmlFor="imgkey">Key</label>
          {bigKeyLoaded ? (
            <div className="code key">
              Key loaded, {keyInput.length.toLocaleString()} characters.
              <button type="button" className="btn-link" onClick={() => setKeyInput("")}>
                Clear
              </button>
            </div>
          ) : (
            <textarea
              id="imgkey"
              rows={3}
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
            />
          )}

          <label className="drop drop-small" htmlFor="keyfile">
            <span className="drop-title">Or load the key from a file</span>
            <input id="keyfile" type="file" accept=".txt,text/plain" onChange={handleKeyFile} />
          </label>

          <button className="btn btn-primary" type="submit" disabled={decLoading}>
            {decLoading && <span className="spinner" aria-hidden="true" />}
            {decLoading ? "Decrypting" : "Decrypt picture"}
          </button>
        </form>

        {decError && (
          <div className="alert alert-error" role="alert">
            {decError}
          </div>
        )}

        {decryptedUrl ? (
          <div className="result">
            <figure className="images single">
              <img className="preview" src={decryptedUrl} alt="Decrypted" />
              <figcaption>Decrypted</figcaption>
            </figure>
            <div className="actions">
              <a className="btn btn-ghost" href={decryptedUrl} download="decrypted.png">
                Download decrypted picture
              </a>
            </div>
          </div>
        ) : (
          <p className="empty">With the right key, the original picture appears here.</p>
        )}
      </section>
    </div>
  );
}