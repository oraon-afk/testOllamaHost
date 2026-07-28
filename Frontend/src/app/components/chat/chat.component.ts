import { Component, ElementRef, ViewChild, inject, OnInit, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, style, transition, animate } from '@angular/animations';
import { ChatService } from '../../services/chat.service';
import { Message } from '../../models/message.model';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss'],
  animations: [
    trigger('fadeSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(15px)' }),
        animate('300ms cubic-bezier(0.2, 0.8, 0.2, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('tabChange', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.98)' }),
        animate('250ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ])
  ]
})
export class ChatComponent implements OnInit, AfterViewChecked {
  private chatService = inject(ChatService);
  
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef<HTMLDivElement>;
  
  activeTab: 'chat' | 'settings' = 'chat';
  messages: Message[] = [];
  newMessageText = '';
  isTyping = false;
  
  // Settings Tab Model Placeholders
  glowIntensity: 'low' | 'medium' | 'high' = 'medium';
  soundEnabled = true;
  terminalNode = 'DEFIANT-NODE-01';

  ngOnInit(): void {
    // Initial welcome message from the node
    this.messages.push({
      id: 'welcome',
      text: 'Oracle connection secure. Node ' + this.terminalNode + ' initialized. Request inputs.',
      sender: 'bot',
      timestamp: new Date()
    });
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  selectTab(tab: 'chat' | 'settings'): void {
    this.activeTab = tab;
  }

  sendMessage(): void {
    const text = this.newMessageText.trim();
    if (!text || this.isTyping) return;
    
    // 1. Add User message
    const userMessage: Message = {
      id: crypto.randomUUID(),
      text,
      sender: 'user',
      timestamp: new Date()
    };
    this.messages.push(userMessage);
    this.newMessageText = '';
    
    // 2. Trigger typing indicator
    this.isTyping = true;
    
    // 3. Request mock response from service
    this.chatService.getMockResponse(text).subscribe({
      next: (reply) => {
        const botMessage: Message = {
          id: crypto.randomUUID(),
          text: reply,
          sender: 'bot',
          timestamp: new Date()
        };
        this.messages.push(botMessage);
        this.isTyping = false;
      },
      error: (err) => {
        const botMessage: Message = {
          id: crypto.randomUUID(),
          text: 'CONNECTION FAILURE: Oracle server node is offline or grid host is unreachable. Please verify terminal credentials and parameters.',
          sender: 'bot',
          timestamp: new Date()
        };
        this.messages.push(botMessage);
        this.isTyping = false;
      }
    });
  }

  private scrollToBottom(): void {
    try {
      if (this.scrollContainer) {
        const el = this.scrollContainer.nativeElement;
        el.scrollTop = el.scrollHeight;
      }
    } catch (err) {
      // Catch scroll layout calculations before elements render
    }
  }
}
