import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, mergeMap } from 'rxjs/operators';
import { QueryParamsModel, QueryResultsModel} from '../../_base/crud';
import { environment } from '../../../../environments/environment';
import { apiUrl } from '../../_config/api.config';
import { Router } from '@angular/router';
// Material
import { MatDialog } from '@angular/material/dialog';
// Partials for CRUD
import { Remark } from '../../remark';
import { DocumentEditorComponent } from 'src/app/views/partials/crud/document-editor/document-editor.component';
import { Documents } from '../_models/document.model';

const BASE_URL = environment.apiUrl;

@Injectable()
export class DocumentService {
  constructor(private http: HttpClient,
    private dialog: MatDialog) {}

  // Show editor popup
  editorPopup(_document: Documents) {
    return this.dialog.open(DocumentEditorComponent, {
      data: {
        document: _document
      },
      width: '650px'
    });
  }

  // Get all remarks
  getAllDocuments(query: string): Observable<any> {
    return this.http.get(BASE_URL + apiUrl.getAllDocuments + query);
  }

  // Add new remark
  createDocument(document: any): Observable<any> {
    return this.http.post(BASE_URL + apiUrl.documentCreate, document);
  }

  // // Update remark
  // updateRemark(remark: any): Observable<any> {
  //   return this.http.put(BASE_URL + apiUrl.remark, remark);
  // }

  // // Delete remark
  // deleteRemark(remark: any): Observable<any> {
  //   return this.http.delete(BASE_URL + apiUrl.remark +'?_id=' + remark._id + '&isDelete=' + remark.isDelete);
  // }
}
