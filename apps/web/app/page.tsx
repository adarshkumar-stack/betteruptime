import Button from "../components/Button"


export default function App() {
  return (
    <div >
      <div className="h-screen w-screen p-4 bg-[radial-gradient(circle_at_50%_-3%,rgba(22,81,184,0.35),transparent_90%)]">
        <div className="h-[10vh] w-full border border-slate-500 rounded-xl bg-black/13">

        </div>
        <div >
            <div className="text-7xl text-center pt-20 font-bold text-shadow-2xs text-shadow-slate-300">
                Monitor Your Website
            </div>
            <div className="text-7xl text-center font-bold text-blue-400 text-shadow-2xs text-shadow-blue-300">
                Get Notified Instantly
            </div>
            <div className="text-xl pt-6 text-center text-slate-600 px-75">
                The fastest most reliable uptime monitoring for modern engineering teams. Real-time alerts via Slack, SMS, and Email when your Stack goes down.
            </div>
            <div className="py-25 px-110 flex justify-around ">
                <Button theme="dark" size="huge" mention="Start monitoring"></Button>
                <Button theme="regular" size="huge" mention="Start monitoring"></Button>
            </div>
        </div>

      </div>
    </div>
  )
}