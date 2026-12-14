//Purpose: Local camera+mic stream ka poora lifecycle. start() getUserMedia bulata hai, stop() har track band karta hai, toggle() track.enabled badalta hai (device chalu rehta hai). requestId purane/der se aaye permission result ko ignore karta hai, aur unmount par tracks apne aap band ho jate hain.
// Is file ka main kaam 4 cheezein hain:
// 1. Start: Camera aur microphone se permission lekar media stream start karna.
// 2. Stop: Camera aur microphone ke saare tracks properly band karna.
// 3. Toggle: Camera ya microphone ko ON/OFF karna, bina device ko completely stop kiye.
// 4. Cleanup: User component se bahar jaaye (unmount ho), toh camera/mic automatically band kar dena.



import { useCallback, useEffect, useRef, useState } from "react";
import { describeMediaError, isMediaSupported } from "../utils/mediaErrors";
//exactDevice() – Specific camera/mic select karna
const exactDevice = (deviceId) => ({ deviceId: { exact: deviceId } });//Is function ka kaam hai browser ko batana ki exactly kaunsa device use karna hai.

export default function useLocalMedia() {
  const [stream, setStream] = useState(null);//stream mein browser se milne wala MediaStream store hoga. - Initially null, kyunki abhi camera/mic start nahi hue.
  const [status, setStatus] = useState("idle");//Ye batata hai ki camera/mic kis condition mein hain. idle - 	Camera/mic start nahi hue
  const [error, setError] = useState("");//Agar camera/mic start nahi ho paate, toh error message yahan store hoga.
  const [enabled, setEnabled] = useState({ audio: true, video: true });//Ye batata hai ki audio aur video tracks enabled hain ya nahi.
  const streamRef = useRef(null);//Isme current MediaStream ka reference store hoga.
  const requestId = useRef(0);

  const release = useCallback(() => {//. release() – Camera/mic ke tracks completely stop karna
    requestId.current += 1;//Request ID ko 1 se increase kar diya. Current ID = 1,Release call hua,New ID = 2 Ab agar Request 1 ka result baad mein aata hai, toh uski ID current ID se match nahi karegi. Is tarah purani request reject ho jayegi.
    streamRef.current?.getTracks().forEach((track) => track.stop()); // for eg - stream mein 2 strack h - audio /video , getTracks() dono tracks dega. forEach() dono par stop() call karega. Result: camera aur microphone ke tracks stop ho jayenge.
    streamRef.current = null;//Ab hum reference clear kar rahe hain, kyunki purana stream stop ho chuka hai.
  }, []);//Empty dependency array ka matlab: release function ke andar koi changing React value dependency ke roop mein use nahi hui, isliye function reference stable rahega.

  const start = useCallback(//s function ka kaam hai browser se camera aur microphone access maangna.
    async ({ audioDeviceId, videoDeviceId } = {}) => { // audioDeviceId  & videoDeviceId – user ka selected microphoneand camera , = {} – agar function ko bina argument call kiya, toh empty object default milega.
      release(); //purane stream ke tracks stop karta hai aur pending request IDs invalidate karta hai.
      setStream(null);//React state se purana stream clear.
      setError("");//purana error message clear.
//Hum ye isliye kar rahe hain taaki nayi request start karne se pehle purana media clean ho.

      if (!isMediaSupported()) {
        setStatus("error");//Agar browser mein getUserMedia API available nahi hai: Status error ho jayega.
        setError(describeMediaError());//User-friendly error message set hoga.
        return false;//function yahin finish ho jayega.
      }

      const id = ++requestId.current;//++requestId.current pehle value increment karega, phir updated value id mein store hogi.
      setStatus("requesting");//UI ko pata chal jayega ki browser camera/mic access request kar raha hai.
      try {//try block – Actual camera/mic request
        const next = await navigator.mediaDevices.getUserMedia({//getUserMedia() browser se camera aur microphone access request karta hai.
          
          audio: audioDeviceId ? exactDevice(audioDeviceId) : true,
          video: videoDeviceId
            ? exactDevice(videoDeviceId)
            : { width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (id !== requestId.current) {//Purani request ka result reject karna
          next.getTracks().forEach((track) => track.stop());//Late aaye hue stream ke saare tracks stop kar diye jayenge
          return false;
        }
        //Stream successfully mil gaya
        streamRef.current = next;//stream ka reference store
        setStream(next);//React state update.
        setEnabled({ audio: true, video: true });//audio aur video ko enabled state mein mark.
        setStatus("live");//status live.
        return true;//successful start.
      } //Agar user permission deny kar de, camera available na ho, ya device start karne mein problem aaye, toh catch execute hoga.
      catch (err) {
        if (id !== requestId.current) return false;
        setStatus("error");
        setError(describeMediaError(err));
        return false;
      }
    },
    [release]
  );
//Ye function tab call hoga jab user camera/mic stream completely stop karna chahe.Example: user meeting leave kar raha hai.
  const stop = useCallback(() => {
    release();//Saare audio/video tracks stop.
    setStream(null);
    setStatus("idle");
  }, [release]);//release dependency hai kyunki stop us function ko use karta hai.

  //toggle - Camera/mic ON-OFF karna
  const toggle = useCallback((kind) => {//e function decide karta hai ki user camera toggle kar raha hai ya microphone.
    const current = streamRef.current;//Current camera/mic stream ko current variable mein store kar diya.
    const tracks =
      kind === "audio" ? current?.getAudioTracks() : current?.getVideoTracks();//- Agar kind === "audio" hai, toh audio tracks nikalo - Otherwise, video tracks nikalo
    if (!tracks?.length) return; //Agar tracks available nahi hain, toh function yahin stop ho jayega.
    const next = !tracks[0].enabled;//Yahan enabled property check ho rahi hai.
    tracks.forEach((track) => {//Selected type ke saare tracks ko same state di ja rahi hai.
      track.enabled = next;
    });
    setEnabled((value) => ({ ...value, [kind]: next }));//...value purani state ki saari properties copy karta hai. , [kind]: next dynamic property update karta hai.
  }, []);
//useEffect() – Component unmount hone par cleanup
//React mein jab component screen se remove ho jata hai, usse unmount kehte hain.
  useEffect(() => release, [release]);//useEffect ka callback directly release return karta hai. React jab component unmount karega, tab release() execute hoga.

  return { stream, status, error, enabled, start, stop, toggle };
}
//stream	    Camera/mic ka MediaStream
// status	    Current status
// error	    Error message
// enabled	  Audio/video ON hai ya OFF
// start	    Camera/mic start karna
// stop	      Camera/mic completely stop karna
// toggle	    Camera ya mic ON/OFF karna