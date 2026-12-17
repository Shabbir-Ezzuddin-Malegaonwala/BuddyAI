import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Code2, FileCode2, Globe, ImageIcon, LayoutDashboard, Map, MessageSquare, Presentation } from 'lucide-react'
import MessageBubble from './MessageBubble'
import LoadingAnimation from './LoadingAnimation'
import { setPendingPrompt } from '../redux/messageSlice'

const suggestions = [
  { text: "Build a Netflix clone", agent: "coding", icon: Code2 },
  { text: "Build an analytics dashboard", agent: "coding", icon: LayoutDashboard },
  { text: "Explain Redis", agent: "chat", icon: MessageSquare },
  { text: "Search today's AI news", agent: "search", icon: Globe },
  { text: "Generate a startup pitch deck", agent: "ppt", icon: Presentation },
  { text: "Create a futuristic city image", agent: "vision", icon: ImageIcon },
  { text: "Plan a 7-day Japan trip", agent: "chat", icon: Map },
  { text: "Write a Python web scraper", agent: "coding", icon: FileCode2 },
]

function MessageList() {
    const {selectedConversation}=useSelector(state=>state.conversation)
    const {messages,isLoading}=useSelector(state=>state.message)
    const dispatch=useDispatch()
    const bottemRef=useRef(null)
   
   useEffect(()=>{
       requestAnimationFrame(()=>{
        bottemRef?.current?.scrollIntoView({
          behavior:"smooth",
          block:"end"
        })
       })
   },[messages?.length,isLoading])


  return (
    <div className='flex-1 overflow-y-auto px-6 py-6 space-y-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
      
      {messages.length==0 || !selectedConversation ?(
        <div className="h-full flex flex-col items-center justify-center gap-4 text-center">
           <div className='flex flex-col gap-1.5'>
               <h1 className='text-[20px] font-semibold text-slate-200 tracking-tight'>BuddyAI</h1>
               <p className='text-[15px] font-semibold text-slate-400 tracking-tight'>How can I help you?</p>
               <p className='text-[13px] text-slate-600 max-w-[340px] leading-relaxed'>Ask me anything — build, research, create documents, or generate images.</p>
           </div>
           <div className='flex flex-wrap justify-center gap-2 mt-1 max-w-[560px]'>
            {suggestions.map(({text,agent,icon:Icon})=>(
              <button
                key={text}
                onClick={()=>dispatch(setPendingPrompt({text,agent}))}
                className='group inline-flex items-center gap-2 text-[12px] text-slate-400 bg-white/[0.04] border border-white/[0.07] px-3.5 py-2 rounded-xl hover:bg-white/[0.08] hover:border-white/[0.12] hover:text-slate-200 transition-colors duration-150 cursor-pointer'
              >
                <Icon size={13} className='text-slate-500 group-hover:text-indigo-400 transition-colors duration-150' />
                {text}
              </button>
            ))}
           </div>
        </div>
      ):
      <div className='space-y-5'>

        {messages?.map((msg,i)=>(
            <div key={msg?._id || i}>
               <MessageBubble role={msg?.role} content={msg?.content} images={msg.images || []} /> 
            </div>
        ))}

        {isLoading && <LoadingAnimation/>}

        
      </div>
      }
      <div ref={bottemRef}/>
    </div>
  )
}

export default MessageList
