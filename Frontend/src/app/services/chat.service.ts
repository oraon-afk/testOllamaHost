import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private http = inject(HttpClient);
  private apiUrl = 'https://testollamahost.onrender.com/api/chat';

  /**
   * Queries the LangChain Python FastAPI backend with the user message
   * and returns the generated LLM reply.
   * @param userMessage The message typed by the user.
   */
  getMockResponse(userMessage: string): Observable<string> {
    return this.http.post<{ response: string }>(this.apiUrl, { message: userMessage }).pipe(
      map(res => res.response)
    );
  }
}
