import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { apiUrl } from '../_config/api.config';

const BASE_URL = environment.apiUrl;

export interface JobseekerResume {
  id: string;
  title: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  isDefault: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class ResumeService {
  constructor(private http: HttpClient) {}

  listMine(): Observable<JobseekerResume[]> {
    return this.http.get<any>(BASE_URL + apiUrl.resumeMine).pipe(
      map((res) => {
        const code = res?.response?.code;
        if (code === 200 || code === 204) {
          const items = Array.isArray(res?.data?.items) ? res.data.items : [];
          return items.map(toResume);
        }
        throw new Error(res?.response?.message || 'Could not load resumes');
      })
    );
  }

  uploadResumeFile(file: File): Observable<string> {
    const form = new FormData();
    form.append('file', file);
    form.append('folderName', 'jobseeker/resume');

    return this.http.post<any>(BASE_URL + apiUrl.uploadFile, form).pipe(
      map((res) => {
        const code = res?.response?.code;
        const fileUploadId = res?.data?._id;
        if ((code === 200 || code === 201) && fileUploadId) {
          return String(fileUploadId);
        }
        throw new Error(res?.response?.message || 'Resume upload failed');
      })
    );
  }

  createResume(title: string, fileUploadId: string): Observable<JobseekerResume> {
    return this.http
      .post<any>(BASE_URL + apiUrl.resumeCreate, {
        title: title.trim(),
        fileUploadId,
      })
      .pipe(
        map((res) => {
          const code = res?.response?.code;
          if ((code === 200 || code === 201) && res?.data?._id) {
            return toResume(res.data);
          }
          throw new Error(res?.response?.message || 'Could not save resume');
        })
      );
  }

  setDefaultResume(id: string): Observable<void> {
    return this.http.put<any>(BASE_URL + apiUrl.resumeDefault, { _id: id }).pipe(
      map((res) => {
        const code = res?.response?.code;
        if (code === 200 || code === 202) {
          return;
        }
        throw new Error(res?.response?.message || 'Could not update the default resume');
      })
    );
  }

  deleteResume(id: string): Observable<void> {
    return this.http
      .delete<any>(BASE_URL + apiUrl.resumeDelete + '?_id=' + encodeURIComponent(id))
      .pipe(
        map((res) => {
          const code = res?.response?.code;
          if (code === 200 || code === 202) {
            return;
          }
          throw new Error(res?.response?.message || 'Could not delete resume');
        })
      );
  }
}

function toResume(row: any): JobseekerResume {
  return {
    id: String(row?._id || ''),
    title: String(row?.title || '').trim(),
    fileName: String(row?.fileName || '').trim(),
    fileUrl: String(row?.fileUrl || '').trim(),
    fileType: String(row?.fileType || '').trim(),
    fileSize: Number(row?.fileSize || 0),
    isDefault: !!row?.isDefault,
    createdAt: row?.createdAt ? String(row.createdAt) : '',
  };
}
