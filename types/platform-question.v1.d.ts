export interface PendingQuestionV1 {
  readonly contract:'cordisx.platform-question/v1'
  readonly schemaVersion:1
  readonly requestKey:string
  readonly turnId:string
  readonly blocking:boolean
  readonly questions:readonly {readonly id:string;readonly prompt:string;readonly choices:readonly string[];readonly mode:'choice'|'custom-choice'|'text'|'unsupported-secret'}[]
}
export type QuestionReplyV1={readonly questionId:string}&({readonly option:number}|{readonly text:string}|{readonly skip:true})
export interface AnswerQuestionV1 {
  readonly action:'answer-question-v1'
  readonly session:{readonly providerId:string;readonly remoteSessionId:string}
  readonly turnId:string
  readonly requestKey:string
  readonly answers:readonly QuestionReplyV1[]
}
