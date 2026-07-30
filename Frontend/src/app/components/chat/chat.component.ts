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

  formatMessage(text: string): string {
    if (!text) return '';
    
    // Escape HTML to prevent XSS
    let escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Handle code blocks: ```lang\ncode\n``` or ```code```
    escaped = escaped.replace(/```(\w*)\r?\n([\s\S]*?)```/g, (match, lang, code) => {
      const languageClass = lang ? ` class="language-${lang}"` : '';
      return `<pre class="code-block"><code${languageClass}>${code.trim()}</code></pre>`;
    });

    // Handle inline code: `code`
    escaped = escaped.replace(/`([^`\n]+)`/g, '<code class="inline-code">$1</code>');

    // Handle bold: **text**
    escaped = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

    // Handle italic: *text*
    escaped = escaped.replace(/\*([^*]+)\*/g, '<em>$1</em>');

    // Handle bullet points and numbered lists line-by-line
    const lines = escaped.split('\n');
    const processedLines = lines.map(line => {
      // Unordered list item
      const ulMatch = line.match(/^(\s*)(?:-\s|\*\s)(.*)/);
      if (ulMatch) {
        const indent = ulMatch[1];
        const content = ulMatch[2];
        const indentStyle = indent ? ` style="margin-left: ${indent.length * 12}px;"` : '';
        return `<div class="list-item"${indentStyle}><span class="list-bullet">•</span> ${content}</div>`;
      }

      // Ordered list item
      const olMatch = line.match(/^(\s*)(\d+)\.\s(.*)/);
      if (olMatch) {
        const indent = olMatch[1];
        const num = olMatch[2];
        const content = olMatch[3];
        const indentStyle = indent ? ` style="margin-left: ${indent.length * 12}px;"` : '';
        return `<div class="list-item"${indentStyle}><span class="list-number">${num}.</span> ${content}</div>`;
      }

      return line;
    });

    return processedLines.join('\n');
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
